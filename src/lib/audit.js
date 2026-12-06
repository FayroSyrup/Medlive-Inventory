import { query } from "@/lib/db";

// db can be a transaction client, or null to use the normal pool
export function audit(db, actorId, pharmacyId, action, detail = {}) {
  const run = db ? db.query.bind(db) : query;
  return run(
    "INSERT INTO audit_log(actor_id, pharmacy_id, action, detail) VALUES($1,$2,$3,$4)",
    [actorId, pharmacyId, action, detail]
  );
}