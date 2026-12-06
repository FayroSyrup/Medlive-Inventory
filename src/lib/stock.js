import { query } from "@/lib/db";

// today's date in Dhaka (the server runs in UTC)
export const TODAY_SQL = "(now() AT TIME ZONE 'Asia/Dhaka')::date";

// out / low / available
export function stockStatus(total, reorderLevel) {
  if (total <= 0) return "out";
  if (total <= reorderLevel) return "low";
  return "available";
}

// medicines of one pharmacy. only unexpired batches count as stock
export async function listMedicines(pharmacyId, q = "") {
  const r = await query(
    `SELECT m.id, m.name, m.name_bn, m.generic_name, m.strength, m.form, m.reorder_level, m.publish,
            COALESCE(SUM(b.qty_remaining) FILTER (WHERE b.expiry_date >= ${TODAY_SQL}), 0)::int AS total_qty,
            MIN(b.expiry_date) FILTER (WHERE b.qty_remaining > 0 AND b.expiry_date >= ${TODAY_SQL})::text AS next_expiry,
            (SELECT x.sell_price FROM batches x
              WHERE x.medicine_id = m.id AND x.qty_remaining > 0 AND x.expiry_date >= ${TODAY_SQL}
              ORDER BY x.expiry_date, x.id LIMIT 1)::float8 AS next_price
     FROM medicines m LEFT JOIN batches b ON b.medicine_id = m.id
     WHERE m.pharmacy_id = $1
       AND ($2 = '' OR m.name ILIKE '%' || $2 || '%' OR m.generic_name ILIKE '%' || $2 || '%' OR m.name_bn ILIKE '%' || $2 || '%')
     GROUP BY m.id ORDER BY m.name`,
    [pharmacyId, q]
  );
  return r.rows.map((m) => ({ ...m, status: stockStatus(m.total_qty, m.reorder_level) }));
}

// batches that still have stock and expire in the next 90 days, or already expired
export async function listExpiry(pharmacyId) {
  const r = await query(
    `SELECT b.id, m.name, m.strength, b.batch_no, b.qty_remaining::int AS qty,
            b.expiry_date::text AS expiry, (b.expiry_date - ${TODAY_SQL}) AS days_left
     FROM batches b JOIN medicines m ON m.id = b.medicine_id
     WHERE b.pharmacy_id = $1 AND b.qty_remaining > 0 AND b.expiry_date <= ${TODAY_SQL} + 90
     ORDER BY b.expiry_date, m.name`,
    [pharmacyId]
  );
  return r.rows;
}