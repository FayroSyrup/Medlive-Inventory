import { query } from "@/lib/db";
import { route, fail } from "@/lib/api";
import { liveSql } from "@/lib/pharmacy";

// who can see the photo: the customer who sent it, the admin, and live pharmacies within 10 km
export const GET = route(["customer", "owner", "staff", "admin"], async (req, { user, params }) => {
  if (!/^\d+$/.test(params.id)) return fail("Not found", 404);
  const r = await query("SELECT customer_id, photo, photo_mime, status FROM medicine_requests WHERE id=$1", [params.id]);
  const row = r.rows[0];
  if (!row || !row.photo) return fail("Not found", 404);

  let allowed = user.role === "admin" || (user.role === "customer" && user.id === row.customer_id);
  if (!allowed && (user.role === "owner" || user.role === "staff") && user.pharmacy_id && row.status === "open") {
    const near = await query(
      `SELECT 1 FROM pharmacies p JOIN medicine_requests m ON m.id = $1
       WHERE p.id = $2 AND ${liveSql("p")} AND ST_DWithin(p.location, m.location, 10000)`,
      [params.id, user.pharmacy_id]
    );
    allowed = near.rowCount > 0;
  }
  if (!allowed) return fail("You are not allowed to do this", 403);

  return new Response(row.photo, {
    headers: { "Content-Type": row.photo_mime, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
});