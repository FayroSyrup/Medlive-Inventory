import { pointsForBill, pointsExpiry } from "@/lib/points.mjs";
import { HttpError } from "@/lib/api";

// subscription is active when not cancelled and not past its end date
export const ACTIVE_SUB_SQL = "s.status = 'active' AND s.expires_at > now()";

// db = pool or client. finds an ACTIVE subscriber of this pharmacy by phone, or null
export async function findSubscriber(db, pharmacyId, phone) {
  const r = await db.query(
    `SELECT u.id AS customer_id, u.name, s.id AS subscription_id
     FROM users u JOIN customer_subscriptions s ON s.customer_id = u.id
     WHERE u.phone = $1 AND u.role = 'customer' AND s.pharmacy_id = $2 AND ${ACTIVE_SUB_SQL}`,
    [phone, pharmacyId]
  );
  return r.rows[0] || null;
}

// points the customer can use today at this pharmacy (expired lots do not count)
export async function getBalance(db, customerId, pharmacyId, now = new Date()) {
  const r = await db.query(
    `SELECT COALESCE(SUM(remaining), 0)::int AS bal FROM points_ledger
     WHERE customer_id=$1 AND pharmacy_id=$2 AND remaining > 0 AND expires_at > $3`,
    [customerId, pharmacyId, now]
  );
  return r.rows[0].bal;
}

// c = transaction client. 1 point per full 100 taka of the net bill
export async function earnPoints(c, { customerId, pharmacyId, saleId, net, now = new Date() }) {
  const pts = pointsForBill(net);
  if (pts > 0) {
    await c.query(
      `INSERT INTO points_ledger(customer_id, pharmacy_id, sale_id, entry_type, points, remaining, expires_at, created_at)
       VALUES($1,$2,$3,'earn',$4,$4,$5,$6)`,
      [customerId, pharmacyId, saleId, pts, pointsExpiry(now), now]
    );
  }
  return pts;
}

// uses the oldest lots first. must run inside a transaction
export async function redeemPoints(c, { customerId, pharmacyId, saleId, points, now = new Date() }) {
  const lots = await c.query(
    `SELECT id, remaining FROM points_ledger
     WHERE customer_id=$1 AND pharmacy_id=$2 AND remaining > 0 AND expires_at > $3
     ORDER BY expires_at, id FOR UPDATE`,
    [customerId, pharmacyId, now]
  );
  let left = points;
  for (const lot of lots.rows) {
    if (left <= 0) break;
    const take = Math.min(lot.remaining, left);
    await c.query("UPDATE points_ledger SET remaining = remaining - $1 WHERE id=$2", [take, lot.id]);
    left -= take;
  }
  if (left > 0) throw new HttpError("Not enough points", 409);
  await c.query(
    `INSERT INTO points_ledger(customer_id, pharmacy_id, sale_id, entry_type, points, created_at)
     VALUES($1,$2,$3,'redeem',$4,$5)`,
    [customerId, pharmacyId, saleId, points, now]
  );
}

// a returned bill: take back what it earned, give back what it used
export async function reverseSalePoints(c, saleId, now = new Date()) {
  const earned = await c.query(
    "SELECT id, customer_id, pharmacy_id, points FROM points_ledger WHERE sale_id=$1 AND entry_type='earn' FOR UPDATE",
    [saleId]
  );
  for (const lot of earned.rows) {
    await c.query("UPDATE points_ledger SET remaining = 0 WHERE id=$1", [lot.id]);
    await c.query(
      `INSERT INTO points_ledger(customer_id, pharmacy_id, sale_id, entry_type, points, created_at)
       VALUES($1,$2,$3,'reverse',$4,$5)`,
      [lot.customer_id, lot.pharmacy_id, saleId, lot.points, now]
    );
  }
  const used = await c.query(
    "SELECT customer_id, pharmacy_id, points FROM points_ledger WHERE sale_id=$1 AND entry_type='redeem'",
    [saleId]
  );
  for (const u of used.rows) {
    await c.query(
      `INSERT INTO points_ledger(customer_id, pharmacy_id, sale_id, entry_type, points, remaining, expires_at, created_at)
       VALUES($1,$2,$3,'restore',$4,$4,$5,$6)`,
      [u.customer_id, u.pharmacy_id, saleId, u.points, pointsExpiry(now), now]
    );
  }
}