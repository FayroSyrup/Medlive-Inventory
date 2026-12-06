import { z } from "zod";
import { query, withTx } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";

const schema = z.object({
  items: z.array(z.object({
    medicine_name: z.string().min(2).max(80),
    qty: z.coerce.number().int().min(1).max(99),
  })).max(30),
});

// customer saves the whole regular medicine list (replaces the old one)
export const PUT = route(["customer"], async (req, { user, params }) => {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const sub = await query(
    "SELECT id FROM customer_subscriptions WHERE id=$1 AND customer_id=$2 AND status='active' AND expires_at > now()",
    [params.id, user.id]
  );
  if (!sub.rowCount) return fail("Active plan not found", 404);

  await withTx(async (c) => {
    await c.query("DELETE FROM regular_medicines WHERE subscription_id=$1", [params.id]);
    for (const it of parsed.data.items) {
      await c.query("INSERT INTO regular_medicines(subscription_id, medicine_name, qty) VALUES($1,$2,$3)", [
        params.id, it.medicine_name.trim(), it.qty,
      ]);
    }
  });
  return ok({ saved: true });
});