
import pg from "pg";

const db = new pg.Client({
  connectionString: process.env.DATABASE_URL,
});

try {
  await db.connect();

  // Identify the connected database
  const info = await db.query(`
    SELECT
      current_database() AS database,
      current_user AS role,
      current_setting('neon.branch_id', true) AS branch_id
  `);

  console.log("\nDATABASE CONNECTION:");
  console.table(info.rows);

  // Inspect existing public tables
  const tables = await db.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `);

  console.log("\nEXISTING TABLES:");
  console.table(tables.rows);

  // Inspect migration tracking table
  const migrationTable = await db.query(`
    SELECT to_regclass('public._migrations') AS migration_table
  `);

  console.log("\nMIGRATION TABLE:");
  console.log(migrationTable.rows[0].migration_table);

  if (migrationTable.rows[0].migration_table) {
    const history = await db.query(`
      SELECT name, applied_at
      FROM public._migrations
      ORDER BY name
    `);

    console.log("\nAPPLIED MIGRATIONS:");
    console.table(history.rows);
  } else {
    console.log("No migration history table exists yet.");
  }
} catch (error) {
  console.error("\nINSPECTION FAILED:", error.message);
  process.exitCode = 1;
} finally {
  await db.end().catch(() => {});
}
