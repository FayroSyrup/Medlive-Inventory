import { withTx } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { audit } from "@/lib/audit";

// remove the remaining stock of a batch (expired or returned to supplier)
export const POST = route(["owner", "staff"], async (req, { user, params }) => {
  const pid = pharmacyIdOf(user);
  const done = await withTx(async (c) => {
    const b = await c.query("SELECT qty_remaining FROM batches WHERE id=$1 AND pharmacy_id=$2 FOR UPDATE", [params.id, pid]);
    if (!b.rowCount) return null;
    await c.query("UPDATE batches SET qty_remaining = 0 WHERE id=$1", [params.id]);
    await audit(c, user.id, pid, "batch.writeoff", { batch_id: Number(params.id), qty: b.rows[0].qty_remaining });
    return true;
  });
  if (!done) return fail("Batch not found", 404);
  return ok({ done: true });
});