import { query, withTx } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { confirmPayment } from "@/lib/payments";
import { audit } from "@/lib/audit";

// admin confirms (money received) or rejects (wrong or fake transaction id)
export const POST = route(["admin"], async (req, { user, params }) => {
  const { action } = await req.json();
  if (action === "confirm") {
    const p = await withTx(async (c) => {
      const row = await confirmPayment(c, params.id);
      await audit(c, user.id, row.pharmacy_id, "payment.confirm", { payment_id: row.id, amount: row.amount });
      return row;
    });
    return ok({ status: "confirmed", id: p.id });
  }
  if (action === "reject") {
    const r = await query("UPDATE payments SET status='rejected' WHERE id=$1 AND status='pending' RETURNING id", [params.id]);
    if (!r.rowCount) return fail("Only a pending payment can be rejected", 409);
    return ok({ status: "rejected" });
  }
  return fail("Unknown action");
});