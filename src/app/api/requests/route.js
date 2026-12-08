import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { sniff, MAX_BYTES } from "@/lib/files";

// customer sends a request: optional photo, optional note, and a location
export const POST = route(["customer"], async (req, { user }) => {
  const form = await req.formData();
  const note = String(form.get("note") || "").trim().slice(0, 300) || null;
  const lat = Number(form.get("lat"));
  const lng = Number(form.get("lng"));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return fail("We need your location to find pharmacies near you");
  }

  let photo = null;
  let mime = null;
  const file = form.get("photo");
  if (file && typeof file !== "string" && file.size > 0) {
    photo = Buffer.from(await file.arrayBuffer());
    if (photo.length > MAX_BYTES) return fail("The photo is too big");
    mime = sniff(photo);
    if (mime !== "image/jpeg" && mime !== "image/png") return fail("Only JPG or PNG photos are allowed");
  }
  if (!photo && !note) return fail("Add a photo or write the medicine name");

  // stop spam: at most 5 open requests per customer
  const open = await query("SELECT COUNT(*)::int AS n FROM medicine_requests WHERE customer_id=$1 AND status='open'", [user.id]);
  if (open.rows[0].n >= 5) return fail("You already have 5 open requests. Delete one first.", 429);

  const r = await query(
    "INSERT INTO medicine_requests(customer_id, note, photo, photo_mime, lat, lng) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",
    [user.id, note, photo, mime, lat, lng]
  );
  return ok({ id: r.rows[0].id }, 201);
});