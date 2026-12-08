import pg from "pg";
import bcrypt from "bcryptjs";

const SUFFIX = " (Sample)"; // set to "" only if you really want these names without the label

const url = process.env.DATABASE_URL;
const db = new pg.Client({
  connectionString: url,
  ssl: url.includes("localhost") ? false : { rejectUnauthorized: false },
});
await db.connect();

if ((await db.query("SELECT 1 FROM users WHERE phone='01810000001'")).rowCount) {
  console.log("sample pharmacies are already there");
  process.exit(0);
}

// name, area, address, approximate latitude and longitude of the area (owners set the exact point on the map)
const PHARMACIES = [
  ["Green Cross Pharmacy", "Dhanmondi", "Road 27, Dhanmondi, Dhaka", 23.7465, 90.376],
  ["Lifeline Pharmacy", "Gulshan 1", "Gulshan 1, Dhaka", 23.7806, 90.4163],
  ["Shefa Pharmacy", "Mirpur 10", "Mirpur 10, Dhaka", 23.8069, 90.3687],
  ["Nirapod Pharmacy", "Uttara", "Uttara, Dhaka", 23.8759, 90.3795],
  ["Probashi Pharmacy", "Mohammadpur", "Town Hall, Mohammadpur, Dhaka", 23.7646, 90.359],
  ["Care Point Pharmacy", "Banani", "Banani, Dhaka", 23.7937, 90.4066],
  ["Arogya Pharmacy", "Motijheel", "Motijheel, Dhaka", 23.733, 90.4172],
  ["Sanjibani Pharmacy", "Badda", "Badda, Dhaka", 23.7818, 90.426],
];

// brand, Bangla name, generic, strength, form, sample price in BDT
const MEDS = [
  ["Napa", "নাপা", "Paracetamol", "500 mg", "tablet", 1.2],
  ["Napa Extra", "নাপা এক্সট্রা", "Paracetamol + Caffeine", "500 mg + 65 mg", "tablet", 2.5],
  ["Ace", "এইস", "Paracetamol", "500 mg", "tablet", 1.2],
  ["Seclo", "সেকলো", "Omeprazole", "20 mg", "capsule", 6],
  ["Maxpro", "ম্যাক্সপ্রো", "Esomeprazole", "20 mg", "tablet", 7],
  ["Fexo", "ফেক্সো", "Fexofenadine", "120 mg", "tablet", 8],
  ["Alatrol", "অ্যালাট্রল", "Cetirizine", "10 mg", "tablet", 2],
  ["Zimax", "জিম্যাক্স", "Azithromycin", "500 mg", "tablet", 30],
  ["Monas", "মনাস", "Montelukast", "10 mg", "tablet", 14],
  ["Amodis", "অ্যামোডিস", "Metronidazole", "400 mg", "tablet", 2.5],
  ["Ceevit", "সিভিট", "Ascorbic acid", "250 mg", "tablet", 1.5],
  ["Orsaline-N", "ওরস্যালাইন-এন", "Oral rehydration salts", "", "sachet", 6],
  ["Cef-3", "সেফ-থ্রি", "Cefixime", "200 mg", "capsule", 14],
  ["Losectil", "লোসেকটিল", "Omeprazole", "20 mg", "capsule", 6.5],
  ["Sergel", "সার্জেল", "Esomeprazole", "20 mg", "capsule", 7],
];

const QTY = [0, 6, 12, 25, 60, 120, 300, 500]; // different stock levels
const hash = await bcrypt.hash("Demo@12345", 10);
const dayDate = "(now() AT TIME ZONE 'Asia/Dhaka')::date + $1::int";

for (const [pi, [name, area, address, lat, lng]] of PHARMACIES.entries()) {
  const phone = `0181000000${pi + 1}`;
  const owner = (await db.query(
    "INSERT INTO users(name, phone, password_hash, role) VALUES($1,$2,$3,'owner') RETURNING id",
    [`Owner of ${name}`, phone, hash]
  )).rows[0].id;
  const pid = (await db.query(
    `INSERT INTO pharmacies(owner_id, name, license_no, address, area, phone, lat, lng, visibility, verified, trial_ends_at)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,true, now() + interval '1 month') RETURNING id`,
    [owner, name + SUFFIX, `SAMPLE-${1000 + pi}`, address, area, phone, lat, lng, pi % 2 === 0 ? "full" : "status"]
  )).rows[0].id;
  await db.query("UPDATE users SET pharmacy_id=$1 WHERE id=$2", [pid, owner]);

  // 12 of the 15 medicines, a different 12 for each pharmacy
  for (const [mi, [brand, bn, generic, strength, form, base]] of MEDS.entries()) {
    if ((mi + pi * 2) % 5 === 0) continue;
    const med = (await db.query(
      `INSERT INTO medicines(pharmacy_id, name, name_bn, generic_name, strength, form, reorder_level)
       VALUES($1,$2,$3,$4,$5,$6,20) RETURNING id`,
      [pid, brand, bn, generic, strength, form]
    )).rows[0].id;

    const qty = QTY[(pi * 3 + mi * 5 + 1) % 8];
    if (qty === 0) continue; // no batch means out of stock
    const price = Math.round(base * (1 + ((pi + mi) % 3) * 0.05) * 10) / 10;
    const soon = (pi + mi) % 7 === 0; // some batches are close to expiry
    const days = soon ? 12 + ((pi + mi) % 15) : 40 + ((pi * 17 + mi * 41) % 300);
    const batches = qty >= 60
      ? [[`${brand.slice(0, 2).toUpperCase()}-A${pi}`, days, Math.round(qty * 0.4)], [`${brand.slice(0, 2).toUpperCase()}-B${pi}`, days + 180, qty - Math.round(qty * 0.4)]]
      : [[`${brand.slice(0, 2).toUpperCase()}-A${pi}`, days, qty]];
    for (const [bno, d, q] of batches) {
      await db.query(
        `INSERT INTO batches(medicine_id, pharmacy_id, batch_no, expiry_date, qty_received, qty_remaining, sell_price)
         VALUES($2,$3,$4,${dayDate.replace("$1", "$1")},$5,$5,$6)`,
        [d, med, pid, bno, q, price]
      );
    }
  }
}

console.log("8 sample pharmacies created. Owner phones: 01810000001 to 01810000008. Password: Demo@12345");
await db.end();