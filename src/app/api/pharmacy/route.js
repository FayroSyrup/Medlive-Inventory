import { z } from "zod";
import { query, withTx } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { audit } from "@/lib/audit";
import { normalizePhone } from "@/lib/phone";

const schema = z.object({
  name: z.string().min(2),
  license_no: z.string().min(3),
  address: z.string().min(5),
  area: z.string().min(2),
  phone: z.string().min(6),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  visibility: z.enum(["off", "status", "full"]).default("status"),
});

const COLUMNS =
  "id, name, license_no, address, area, phone, lat, lng, visibility, verified, trial_ends_at, paid_until";

export const GET = route(["owner", "staff"], async (req, { user }) => {
  const r = await query(`SELECT ${COLUMNS} FROM pharmacies WHERE id=$1`, [pharmacyIdOf(user)]);
  return ok({ pharmacy: r.rows[0] });
});

// owner creates the pharmacy once
export const POST = route(["owner"], async (req, { user }) => {
  if (user.pharmacy_id) return fail("You already have a pharmacy", 409);
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;

  const id = await withTx(async (c) => {
    const r = await c.query(
      `INSERT INTO pharmacies(owner_id, name, license_no, address, area, phone, lat, lng, visibility)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [user.id, d.name, d.license_no, d.address, d.area, normalizePhone(d.phone), d.lat, d.lng, d.visibility]
    );
    await c.query("UPDATE users SET pharmacy_id=$1 WHERE id=$2", [r.rows[0].id, user.id]);
    await audit(c, user.id, r.rows[0].id, "pharmacy.create", { name: d.name });
    return r.rows[0].id;
  });
  return ok({ id }, 201);
});

export const PATCH = route(["owner"], async (req, { user }) => {
  const id = pharmacyIdOf(user);
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;

  const cur = (await query(
    "SELECT name, license_no, address, area, phone, lat, lng, verified FROM pharmacies WHERE id=$1", [id]
  )).rows[0];
  const next = {
    name: d.name, license_no: d.license_no, address: d.address, area: d.area,
    phone: normalizePhone(d.phone), lat: d.lat, lng: d.lng,
  };
  const changed = Object.keys(next).filter((k) => String(cur[k]) !== String(next[k]));

  // visibility is the owner's own choice, so it applies at once
  await query("UPDATE pharmacies SET visibility=$1 WHERE id=$2", [d.visibility, id]);
  if (changed.length === 0) return ok({ saved: true, pending: false });

  // not approved yet: the admin will see everything at approval, so edit freely
  if (!cur.verified) {
    await query(
      `UPDATE pharmacies SET name=$1, license_no=$2, address=$3, area=$4, phone=$5, lat=$6, lng=$7 WHERE id=$8`,
      [next.name, next.license_no, next.address, next.area, next.phone, next.lat, next.lng, id]
    );
    await audit(null, user.id, id, "pharmacy.update", { fields: changed });
    return ok({ saved: true, pending: false });
  }

  // approved: ask the admin. a new request replaces the old waiting one
  const changes = Object.fromEntries(changed.map((k) => [k, next[k]]));
  await withTx(async (c) => {
    await c.query("UPDATE pharmacy_change_requests SET status='cancelled' WHERE pharmacy_id=$1 AND status='pending'", [id]);
    await c.query("INSERT INTO pharmacy_change_requests(pharmacy_id, requested_by, changes) VALUES($1,$2,$3)", [id, user.id, changes]);
    await audit(c, user.id, id, "pharmacy.change_request", { fields: changed });
  });
  return ok({ saved: true, pending: true });
});