import { Pool } from "pg";

// one pool for the whole app (reused when the dev server reloads)
const g = globalThis;
const url = process.env.DATABASE_URL || "";

export const pool =
  g.pgPool ||
  new Pool({
    connectionString: url,
    ssl: url.includes("localhost") ? false : { rejectUnauthorized: false },
    max: 5,
  });
if (process.env.NODE_ENV !== "production") g.pgPool = pool;

export const query = (text, params) => pool.query(text, params);

// run many queries as one transaction. if anything throws, all is rolled back
export async function withTx(fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}