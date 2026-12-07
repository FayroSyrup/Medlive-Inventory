import pg from "pg";
import bcrypt from "bcryptjs";

const url = process.env.DATABASE_URL;
const db = new pg.Client({
  connectionString: url,
  ssl: url.includes("localhost") ? false : { rejectUnauthorized: false },
});
await db.connect();

if ((await db.query("SELECT 1 FROM users WHERE phone='01711111111'")).rowCount) {
  console.log("demo data is already there");
  process.exit(0);
}

const hash = await bcrypt.hash("Demo@12345", 10);
const user = async (name, phone, role, pharmacyId = null) =>
  (await db.query(
    "INSERT INTO users(name, phone, password_hash, role, pharmacy_id) VALUES($1,$2,$3,$4,$5) RETURNING id",
    [name, phone, hash, role, pharmacyId]
  )).rows[0].id;

async function pharmacy(ownerId, name, lic, area, address, lat, lng, visibility) {
  const id = (await db.query(
    `INSERT INTO pharmacies(owner_id, name, license_no, address, area, phone, lat, lng, visibility, verified, trial_ends_at)
     VALUES($1,$2,$3,$4,$5,'01711111111',$6,$7,$8,true, now() + interval '1 month') RETURNING id`,
    [ownerId, name, lic, address, area, lat, lng, visibility]
  )).rows[0].id;
  await db.query("UPDATE users SET pharmacy_id=$1 WHERE id=$2", [id, ownerId]);
  return id;
}

// pharmacy 1: shows exact quantity and price
const owner1 = await user("Md. Nurul Amin", "01711111111", "owner");
const p1 = await pharmacy(owner1, "Modina Pharmacy", "DGDA-DEMO-001", "Aftabnagar", "Aftabnagar, Dhaka", 23.7685, 90.4254, "full");
await user("Sales Staff", "01722222222", "staff", p1);
// pharmacy 2: shows status only
const owner2 = await user("Rahim Uddin", "01744444444", "owner");
const p2 = await pharmacy(owner2, "City Care Pharmacy", "DGDA-DEMO-002", "Rampura", "Rampura Bazar, Dhaka", 23.7612, 90.4219, "status");

// medicine, bangla name, generic, strength, form, reorder, [batch, days to expiry, qty, price]
const meds = [
  ["Napa", "নাপা", "Paracetamol", "500 mg", "tablet", 20, [["N-001", 25, 100, 1.2], ["N-002", 200, 300, 1.0]]],
  ["Seclo", "সেকলো", "Omeprazole", "20 mg", "capsule", 10, [["S-001", 50, 8, 6]]],
  ["Ace Plus", "এইস প্লাস", "Paracetamol + Caffeine", "500 mg", "tablet", 10, [["A-001", 85, 50, 2.5]]],
  ["Fexo", "ফেক্সো", "Fexofenadine", "120 mg", "tablet", 10, [["F-001", 10, 15, 8]]],
  ["Zimax", "জিম্যাক্স", "Azithromycin", "500 mg", "tablet", 5, [["Z-001", -5, 5, 30]]], // already expired, for the demo
];
for (const pid of [p1, p2]) {
  for (const [name, bn, gen, str, form, re, batches] of meds) {
    const m = (await db.query(
      "INSERT INTO medicines(pharmacy_id, name, name_bn, generic_name, strength, form, reorder_level) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id",
      [pid, name, bn, gen, str, form, re]
    )).rows[0].id;
    for (const [bno, days, qty, price] of batches) {
      await db.query(
        `INSERT INTO batches(medicine_id, pharmacy_id, batch_no, expiry_date, qty_received, qty_remaining, sell_price)
         VALUES($1,$2,$3,(now() AT TIME ZONE 'Asia/Dhaka')::date + $4::int,$5,$5,$6)`,
        [m, pid, bno, days, qty, price]
      );
    }
  }
}

// a customer with an active plan at pharmacy 1 and 120 points
const cust = await user("Demo Customer", "01733333333", "customer");
const sub = (await db.query(
  "INSERT INTO customer_subscriptions(customer_id, pharmacy_id, consent_at, expires_at) VALUES($1,$2,now(), now() + interval '1 month') RETURNING id",
  [cust, p1]
)).rows[0].id;
await db.query("INSERT INTO regular_medicines(subscription_id, medicine_name, qty) VALUES($1,'Napa 500 mg',2), ($1,'Seclo 20 mg',1)", [sub]);
await db.query(
  `INSERT INTO points_ledger(customer_id, pharmacy_id, entry_type, points, remaining, expires_at)
   VALUES($1,$2,'earn',120,120, now() + interval '6 months')`,
  [cust, p1]
);

console.log("demo ready. password for every demo user: Demo@12345");
console.log("owner 01711111111 | staff 01722222222 | customer 01733333333 | owner 2 01744444444");
await db.end();