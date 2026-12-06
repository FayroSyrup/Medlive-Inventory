import pg from "pg";
import bcrypt from "bcryptjs";

const url = process.env.DATABASE_URL;
const client = new pg.Client({
  connectionString: url,
  ssl: url.includes("localhost") ? false : { rejectUnauthorized: false },
});
await client.connect();

const phone = process.env.ADMIN_PHONE;
const password = process.env.ADMIN_PASSWORD;
if (!phone || !password) throw new Error("Set ADMIN_PHONE and ADMIN_PASSWORD in .env.local");

const hash = await bcrypt.hash(password, 10);
await client.query(
  `INSERT INTO users(name, phone, password_hash, role) VALUES('Medlive Admin', $1, $2, 'admin')
   ON CONFLICT (phone) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin'`,
  [phone, hash]
);
console.log("admin ready:", phone);
await client.end();