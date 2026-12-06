import { z } from "zod";
import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { buildPaymentRequest } from "@/lib/payments";

const schema = z.object({
  kind: z.string(),
  pharmacy_id: z.coerce.number().optional(),
  method: z.enum(["bkash", "nagad", "cash"]),
  trx_id: z.string().min(6, "Transaction ID is too short").optional(),
  consent: z.boolean().optional(),
});

// wallet or cash payment. it waits as "pending" until the admin confirms it (assumption A3)
export const POST = route(["owner", "customer"], async (req, { user }) => {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;
  if (d.method !== "cash" && !d.trx_id) return fail("Enter the transaction ID from your wallet");

  const pay = await buildPaymentRequest(user, d);
  const r = await query(
    `INSERT INTO payments(kind, payer_id, pharmacy_id, amount, method, trx_id)
     VALUES($1,$2,$3,$4,$5,$6) RETURNING id`,
    [pay.kind, user.id, pay.pharmacyId, pay.amount, d.method, d.trx_id || null]
  );
  return ok({ id: r.rows[0].id }, 201);
});