import { query } from "@/lib/db";
import { TODAY_SQL, stockStatus } from "@/lib/stock";
import { liveSql } from "@/lib/pharmacy";

// q = medicine text. lat and lng are optional. radiusKm default 5, max 50
export async function searchMedicine({ q, lat, lng, radiusKm = 5 }) {
  const hasLoc = Number.isFinite(lat) && Number.isFinite(lng);
  const like = "%" + q.replace(/[\\%_]/g, (m) => "\\" + m) + "%"; // user text cannot act as a wildcard
  const params = [like];
  let distance = "NULL::float8";
  let near = "";
  if (hasLoc) {
    params.push(lng, lat, Math.min(radiusKm, 50) * 1000); // $2 lng, $3 lat, $4 meters
    distance = "ST_Distance(p.location, ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography)";
    near = "AND ST_DWithin(p.location, ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography, $4)";
  }

  const r = await query(
    `SELECT p.id AS pharmacy_id, p.name AS pharmacy_name, p.address, p.area, p.phone, p.lat, p.lng, p.visibility,
            m.name, m.name_bn, m.strength, m.form, m.reorder_level,
            COALESCE(SUM(b.qty_remaining) FILTER (WHERE b.expiry_date >= ${TODAY_SQL}), 0)::int AS total_qty,
            (SELECT x.sell_price FROM batches x
              WHERE x.medicine_id = m.id AND x.qty_remaining > 0 AND x.expiry_date >= ${TODAY_SQL}
              ORDER BY x.expiry_date, x.id LIMIT 1)::float8 AS price,
            ${distance} AS distance_m
     FROM pharmacies p
     JOIN medicines m ON m.pharmacy_id = p.id
     LEFT JOIN batches b ON b.medicine_id = m.id
     WHERE ${liveSql("p")} AND p.visibility <> 'off' AND m.publish
       AND (m.name ILIKE $1 OR m.generic_name ILIKE $1 OR m.name_bn ILIKE $1)
       ${near}
     GROUP BY p.id, m.id
     ORDER BY distance_m NULLS LAST, p.name
     LIMIT 60`,
    params
  );

  return r.rows.map((x) => {
    const out = {
      pharmacy_id: x.pharmacy_id, pharmacy_name: x.pharmacy_name, address: x.address, area: x.area,
      phone: x.phone, lat: x.lat, lng: x.lng, distance_m: x.distance_m,
      medicine: x.name, medicine_bn: x.name_bn, strength: x.strength, form: x.form,
      status: stockStatus(x.total_qty, x.reorder_level),
    };
    // exact numbers only if the pharmacy allowed them
    if (x.visibility === "full") {
      out.qty = x.total_qty;
      out.price = x.price;
    }
    return out;
  });
}