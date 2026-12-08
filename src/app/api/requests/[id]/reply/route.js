import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf, liveSql } from "@/lib/pharmacy";
import { audit } from "@/lib/audit";

// a pharmacy tells the customer "we have it"
export const POST = route(["owner", "staff"], async (req, { user, params }) => {
  const pid = pharmacyIdOf(user);
  if (!/^\d+$/.test(params.id)) return fail("Not found", 404);
  const body = await req.json().catch(() => ({}));
  const message = String(body.message || "We have it. Please come to the shop.").trim().slice(0, 200);

  const near = await query(
    `SELECT 1 FROM pharmacies p JOIN medicine_requests m ON m.id = $1
     WHERE p.id = $2 AND m.status = 'open' AND ${liveSql("p")} AND ST_DWithin(p.location, m.location, 10000)`,
    [params.id, pid]
  );
  if (!near.rowCount) return fail("This request is not available to your pharmacy", 404);

  await query(
    `INSERT INTO request_replies(request_id, pharmacy_id, message) VALUES($1,$2,$3)
     ON CONFLICT (request_id, pharmacy_id) DO UPDATE SET message = EXCLUDED.message`,
    [params.id, pid, message]
  );
  await audit(null, user.id, pid, "request.reply", { request_id: Number(params.id) });
  return ok({ sent: true });
});