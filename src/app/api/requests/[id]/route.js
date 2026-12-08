import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";

// customer deletes own request (the photo is deleted with it)
export const DELETE = route(["customer"], async (req, { user, params }) => {
  if (!/^\d+$/.test(params.id)) return fail("Not found", 404);
  const r = await query("DELETE FROM medicine_requests WHERE id=$1 AND customer_id=$2 RETURNING id", [params.id, user.id]);
  if (!r.rowCount) return fail("Request not found", 404);
  return ok({ deleted: true });
});