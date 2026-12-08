import { withTx } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { audit } from "@/lib/audit";

// only these columns can ever be changed through a request
const ALLOWED = ["name", "license_no", "address", "area", "phone", "lat", "lng"];

export const POST = route(["admin"], async (req, { user, params }) => {
  const { action } = await req.json();
  if (!["approve", "reject"].includes(action)) return fail("Unknown action");

  const done = await withTx(async (c) => {
    const r = (await c.query("SELECT * FROM pharmacy_change_requests WHERE id=$1 AND status='pending' FOR UPDATE", [params.id])).rows[0];
    if (!r) return null;
    if (action === "approve") {
      const cols = Object.keys(r.changes).filter((k) => ALLOWED.includes(k));
      if (cols.length) {
        const sets = cols.map((k, i) => `${k} = $${i + 1}`).join(", ");
        await c.query(`UPDATE pharmacies SET ${sets} WHERE id = $${cols.length + 1}`, [...cols.map((k) => r.changes[k]), r.pharmacy_id]);
      }
    }
    await c.query(
      "UPDATE pharmacy_change_requests SET status=$1, reviewed_by=$2, reviewed_at=now() WHERE id=$3",
      [action === "approve" ? "approved" : "rejected", user.id, params.id]
    );
    await audit(c, user.id, r.pharmacy_id, `pharmacy.change_${action}`, { request_id: r.id });
    return true;
  });
  if (!done) return fail("This request is not waiting any more", 409);
  return ok({ done: true });
});