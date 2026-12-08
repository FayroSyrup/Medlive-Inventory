import { query, withTx } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { sniff, MAX_BYTES } from "@/lib/files";
import { audit } from "@/lib/audit";

const KINDS = ["drug_license", "trade_license", "other"];

export const GET = route(["owner"], async (req, { user }) => {
  const r = await query(
    `SELECT id, kind, file_name, mime, size, to_char(uploaded_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD HH24:MI') AS at
     FROM pharmacy_documents WHERE pharmacy_id = $1 ORDER BY id DESC`,
    [pharmacyIdOf(user)]
  );
  return ok({ documents: r.rows });
});

// upload one document. a new licence replaces the old one of the same type
export const POST = route(["owner"], async (req, { user }) => {
  const pid = pharmacyIdOf(user);
  const form = await req.formData();
  const kind = String(form.get("kind") || "");
  const file = form.get("file");
  if (!KINDS.includes(kind)) return fail("Choose the document type");
  if (!file || typeof file === "string") return fail("Choose a file");

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > MAX_BYTES) return fail("The file is too big. Maximum is 3.5 MB.");
  const mime = sniff(buf);
  if (!mime) return fail("Only PDF, JPG or PNG files are allowed");

  await withTx(async (c) => {
    if (kind !== "other") await c.query("DELETE FROM pharmacy_documents WHERE pharmacy_id=$1 AND kind=$2", [pid, kind]);
    await c.query(
      "INSERT INTO pharmacy_documents(pharmacy_id, kind, file_name, mime, size, data) VALUES($1,$2,$3,$4,$5,$6)",
      [pid, kind, String(file.name || "document").slice(0, 120), mime, buf.length, buf]
    );
    await audit(c, user.id, pid, "document.upload", { kind });
  });
  return ok({ saved: true }, 201);
});