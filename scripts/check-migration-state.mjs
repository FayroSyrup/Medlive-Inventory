import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is missing");

const db = new pg.Client({
  connectionString: url,
  ssl: url.includes("localhost") ? false : { rejectUnauthorized: false }
});

try {
  await db.connect();

  const result = await db.query(`
    SELECT
      table_name,
      column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
  `);

  const indexResult = await db.query(`
    SELECT indexname
    FROM pg_indexes
    WHERE schemaname = 'public'
  `);

  const constraintResult = await db.query(`
    SELECT conname
    FROM pg_constraint
    WHERE connamespace = 'public'::regnamespace
  `);

  const extensionResult = await db.query(`
    SELECT extname
    FROM pg_extension
    WHERE extname = 'postgis'
  `);

  const columns = new Set(
    result.rows.map(r => `${r.table_name}.${r.column_name}`)
  );

  const indexes = new Set(indexResult.rows.map(r => r.indexname));
  const constraints = new Set(constraintResult.rows.map(r => r.conname));

  const requiredColumns = {
    users: ["id", "name", "email", "phone", "password_hash", "role", "pharmacy_id", "created_at"],
    pharmacies: ["id", "owner_id", "name", "license_no", "address", "area", "phone", "lat", "lng", "location", "visibility", "verified", "trial_ends_at", "paid_until", "created_at"],
    audit_log: ["id", "actor_id", "pharmacy_id", "action", "detail", "created_at"],
    medicines: ["id", "pharmacy_id", "name", "name_bn", "generic_name", "strength", "form", "reorder_level", "publish", "created_at"],
    batches: ["id", "medicine_id", "pharmacy_id", "batch_no", "expiry_date", "qty_received", "qty_remaining", "cost_price", "sell_price", "created_at"],
    customer_subscriptions: ["id", "customer_id", "pharmacy_id", "status", "consent_at", "started_at", "expires_at", "last_reminded_at"],
    regular_medicines: ["id", "subscription_id", "medicine_name", "qty"],
    payments: ["id", "kind", "payer_id", "pharmacy_id", "amount", "method", "trx_id", "stripe_session_id", "status", "created_at", "confirmed_at"],
    points_ledger: ["id", "customer_id", "pharmacy_id", "sale_id", "entry_type", "points", "remaining", "expires_at", "created_at"],
    otp_codes: ["id", "customer_id", "pharmacy_id", "code_hash", "expires_at", "attempts", "used"],
    sales: ["id", "pharmacy_id", "staff_id", "subtotal", "discount", "total", "points_earned", "points_redeemed", "status", "created_at", "returned_at"],
    sale_items: ["id", "sale_id", "medicine_id", "batch_id", "qty", "unit_price"],
    notifications: ["id", "pharmacy_id", "customer_id", "kind", "batch_id", "message", "created_at"]
  };

  const expectedIndexes = [
    "pharmacies_location_idx",
    "batches_fefo_idx",
    "medicines_name_idx",
    "payments_trx_unique",
    "points_lots_idx",
    "points_sale_idx",
    "sales_pharmacy_idx",
    "notif_batch_kind_idx"
  ];

  const expectedConstraints = [
    "users_pharmacy_fk",
    "points_sale_fk"
  ];

  const missingColumns = [];

  for (const [table, names] of Object.entries(requiredColumns)) {
    for (const name of names) {
      if (!columns.has(`${table}.${name}`)) {
        missingColumns.push(`${table}.${name}`);
      }
    }
  }

  const missingIndexes = expectedIndexes.filter(x => !indexes.has(x));
  const missingConstraints = expectedConstraints.filter(x => !constraints.has(x));

  console.log("\nMIGRATION 001-007 SCHEMA CHECK");
  console.log("PostGIS:", extensionResult.rowCount ? "PRESENT" : "MISSING");
  console.log("Missing columns:", missingColumns);
  console.log("Missing indexes:", missingIndexes);
  console.log("Missing constraints:", missingConstraints);

  console.log("\nMIGRATION 008 TARGET");
  console.log("pharmacy_documents:", columns.has("pharmacy_documents.id") ? "EXISTS" : "NOT FOUND");
  console.log("pharmacy_documents_idx:", indexes.has("pharmacy_documents_idx") ? "EXISTS" : "NOT FOUND");

  console.log("\nMIGRATION 009 TARGET");
  console.log("pharmacy_change_requests:", columns.has("pharmacy_change_requests.id") ? "EXISTS" : "NOT FOUND");
  console.log("one_pending_change_idx:", indexes.has("one_pending_change_idx") ? "EXISTS" : "NOT FOUND");

  const passed =
    !missingColumns.length &&
    !missingIndexes.length &&
    !missingConstraints.length &&
    extensionResult.rowCount > 0;

  console.log("\nBASELINE RESULT:", passed ? "PASS" : "NEEDS INVESTIGATION");
} finally {
  await db.end();
}
