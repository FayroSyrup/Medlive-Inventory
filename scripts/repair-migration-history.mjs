import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is missing");

const db = new pg.Client({
  connectionString: url,
  ssl: url.includes("localhost") ? false : { rejectUnauthorized: false }
});

const previousMigrations = [
  "001_users.sql",
  "002_pharmacies.sql",
  "003_inventory.sql",
  "004_subscriptions.sql",
  "005_loyalty.sql",
  "006_sales.sql",
  "007_notifications.sql"
];

try {
  await db.connect();

  const info = await db.query(`
    SELECT current_database() AS database,
           current_setting('neon.branch_id', true) AS branch_id
  `);

  if (
    info.rows[0].database !== "neondb" ||
    info.rows[0].branch_id !== "br-winter-dew-bid5xto6"
  ) {
    throw new Error("Unexpected database or Neon branch. Aborting.");
  }

  const history = await db.query(
    "SELECT name FROM _migrations"
  );

  if (history.rowCount !== 0) {
    throw new Error("Migration history is no longer empty. Aborting.");
  }

  const targets = await db.query(`
    SELECT
      to_regclass('public.pharmacy_documents') AS documents,
      to_regclass('public.pharmacy_change_requests') AS changes
  `);

  if (targets.rows[0].documents || targets.rows[0].changes) {
    throw new Error("Migration 008 or 009 target already exists. Aborting.");
  }

  await db.query("BEGIN");

  try {
    await db.query(
      "INSERT INTO _migrations (name) SELECT unnest($1::text[])",
      [previousMigrations]
    );

    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  }

  console.log("Migration history reconciled:");
  console.table(previousMigrations.map(name => ({ name })));
} finally {
  await db.end();
}
