import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { audit } from "@/lib/audit";

// admin approves or removes approval. approving starts the 1 month free trial
export const POST = route(["admin"], async (req, { user, params }) => {
  const { verified } = await req.json();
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