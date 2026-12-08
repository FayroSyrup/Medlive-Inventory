import { query } from "@/lib/db";
import { route, fail } from "@/lib/api";

// only the owner of that pharmacy and the admin can open a document
export const GET = route(["owner", "admin"], async (req, { user, params }) => {
  if (!/^\d+$/.test(params.id)) return fail("Not found", 404);
  const r = await query("SELECT pharmacy_id, mime, file_name, data FROM pharmacy_documents WHERE id=$1", [params.id]);
  const d = r.rows[0];
  if (!d) return fail("Not found", 404);
  if (user.role === "owner" && user.pharmacy_id !== d.pharmacy_id) return fail("You are not allowed to do this", 403);
  return new Response(d.data, {
    headers: {
      "Content-Type": d.mime,
      "Content-Disposition": `inline; filename="${encodeURIComponent(d.file_name)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
});