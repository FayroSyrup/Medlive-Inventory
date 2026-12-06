import { withTx } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";

// cancel the plan and delete the medicine list (consent withdrawn)
export const POST = route(["customer"], async (req, { user, params }) => {
  const done = await withTx(async (c) => {
    const r = await c.query(
      "UPDATE customer_subscriptions SET status='cancelled' WHERE id=$1 AND customer_id=$2 RETURNING id",
      [params.id, user.id]
    );
    if (!r.rowCount) return false;
    await c.query("DELETE FROM regular_medicines WHERE subscription_id=$1", [params.id]);
    return true;
  });
  if (!done) return fail("Plan not found", 404);
  return ok({ cancelled: true });
});