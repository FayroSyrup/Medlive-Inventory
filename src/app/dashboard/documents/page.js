import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import DocumentUploader from "@/components/DocumentUploader";

export default async function DocumentsPage() {
  const user = await requirePage(["owner"]);
  const docs = (await query(
    `SELECT id, kind, file_name, size, to_char(uploaded_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD HH24:MI') AS at
     FROM pharmacy_documents WHERE pharmacy_id = $1 ORDER BY id DESC`,
    [user.pharmacy_id]
  )).rows;
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Documents</h1>
      <p className="mb-4">The admin checks your drug licence and trade licence before customers can find your pharmacy.</p>
      <DocumentUploader docs={docs} />
    </div>
  );
}