import { z } from "zod";
import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { TODAY_SQL } from "@/lib/stock";
import { audit } from "@/lib/audit";

const schema = z.object({
  batch_no: z.string().min(1),
  expiry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter the expiry date"),
  qty_received: z.coerce.number().int().min(1, "Quantity must be at least 1"),
  cost_price: z.coerce.number().min(0).default(0),
  sell_price: z.coerce.number().min(0),
});

// stock in: add one batch to a medicine
export const POST = route(["owner", "staff"], async (req, { user, params }) => {
  const pid = pharmacyIdOf(user);
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;

  const med = await query("SELECT id FROM medicines WHERE id=$1 AND pharmacy_id=$2", [params.id, pid]);
  if (!med.rowCount) return fail("Medicine not found", 404);

  // never receive stock that is already expired
  const fresh = await query(`SELECT $1::date >= ${TODAY_SQL} AS ok`, [d.expiry_date]);
  if (!fresh.rows[0].ok) return fail("This expiry date is in the past. Expired stock cannot be added.");

  const r = await query(
    `INSERT INTO batches(medicine_id, pharmacy_id, batch_no, expiry_date, qty_received, qty_remaining, cost_price, sell_price)
     VALUES($1,$2,$3,$4,$5,$5,$6,$7) RETURNING id`,
    [params.id, pid, d.batch_no.trim(), d.expiry_date, d.qty_received, d.cost_price, d.sell_price]
  );
  await audit(null, user.id, pid, "batch.add", { batch_id: r.rows[0].id, qty: d.qty_received });
  return ok({ id: r.rows[0].id }, 201);
});