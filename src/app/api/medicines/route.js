import { z } from "zod";
import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { listMedicines } from "@/lib/stock";
import { audit } from "@/lib/audit";

const schema = z.object({
  name: z.string().min(2),
  name_bn: z.string().optional(),
  generic_name: z.string().optional(),
  strength: z.string().default(""),
  form: z.string().optional(),
  reorder_level: z.coerce.number().int().min(0).default(10),
});

export const GET = route(["owner", "staff"], async (req, { user }) => {
  const q = new URL(req.url).searchParams.get("q") || "";
  return ok({ medicines: await listMedicines(pharmacyIdOf(user), q) });
});

export const POST = route(["owner", "staff"], async (req, { user }) => {
  const pid = pharmacyIdOf(user);
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;
  const r = await query(
    `INSERT INTO medicines(pharmacy_id, name, name_bn, generic_name, strength, form, reorder_level)
     VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
    [pid, d.name.trim(), d.name_bn || null, d.generic_name || null, d.strength.trim(), d.form || null, d.reorder_level]
  );
  await audit(null, user.id, pid, "medicine.create", { id: r.rows[0].id, name: d.name });
  return ok({ id: r.rows[0].id }, 201);
});