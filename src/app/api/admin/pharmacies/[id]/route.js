import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { audit } from "@/lib/audit";

// admin approves or removes approval. approving needs both licences and starts the 1 month free trial
export const POST = route(["admin"], async (req, { user, params }) => {
  const { verified } = await req.json();
  if (verified) {
    const have = await query(
      "SELECT DISTINCT kind FROM pharmacy_documents WHERE pharmacy_id=$1 AND kind IN ('drug_license','trade_license')",
      [params.id]
    );
    if (have.rowCount < 2) return fail("Upload both the drug licence and the trade licence first.", 409);
  }
  const r = await query(
    `UPDATE pharmacies
     SET verified = $1,
         trial_ends_at = CASE WHEN $1 THEN COALESCE(trial_ends_at, now() + interval '1 month') ELSE trial_ends_at END
     WHERE id = $2 RETURNING id`,
    [Boolean(verified), params.id]
  );
  if (!r.rowCount) return fail("Pharmacy not found", 404);
  await audit(null, user.id, Number(params.id), verified ? "pharmacy.verify" : "pharmacy.unverify");
  return ok({ done: true });
});