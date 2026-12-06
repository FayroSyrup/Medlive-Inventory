import { pool, withTx } from "@/lib/db";
import { HttpError } from "@/lib/api";
import { TODAY_SQL } from "@/lib/stock";
import { findSubscriber, getBalance, earnPoints, redeemPoints, reverseSalePoints } from "@/lib/loyalty";
import { checkRedeem, discountForPoints } from "@/lib/points.mjs";
import { consumeOtp } from "@/lib/otp";
import { audit } from "@/lib/audit";

const money = (n) => Math.round(n * 100) / 100;

// items: [{ medicine_id, qty }]. phone is optional (subscriber). redeem = points to use
export async function createSale({ user, pharmacyId, items, phone, redeem = 0, otp }) {
  if (!items?.length) throw new HttpError("Add at least one medicine");

  // only an ACTIVE subscriber can earn or use points
  const subscriber = phone ? await findSubscriber(pool, pharmacyId, phone) : null;
  if (redeem > 0) {
    if (!subscriber) throw new HttpError("Only active subscribers can use points");
    // checked before the transaction so a wrong try is still counted
    if (!(await consumeOtp(pool, subscriber.customer_id, pharmacyId, otp))) {
      throw new HttpError("Wrong or expired code", 403);
    }
  }

  return withTx(async (c) => {
    // 1. take stock, earliest expiry first
    const lines = [];
    for (const it of items) {
      const want = Number(it.qty);
      if (!Number.isInteger(want) || want <= 0) throw new HttpError("Quantity must be a whole number");
      const med = await c.query("SELECT name FROM medicines WHERE id=$1 AND pharmacy_id=$2", [it.medicine_id, pharmacyId]);
      if (!med.rowCount) throw new HttpError("Medicine not found", 404);

      const batches = await c.query(
        `SELECT id, qty_remaining, sell_price FROM batches
         WHERE medicine_id=$1 AND qty_remaining > 0 AND expiry_date >= ${TODAY_SQL}
         ORDER BY expiry_date, id FOR UPDATE`,
        [it.medicine_id]
      );
      let left = want;
      for (const b of batches.rows) {
        if (left === 0) break;
        const take = Math.min(b.qty_remaining, left);
        await c.query("UPDATE batches SET qty_remaining = qty_remaining - $1 WHERE id=$2", [take, b.id]);
        lines.push({ medicine_id: it.medicine_id, batch_id: b.id, qty: take, unit_price: Number(b.sell_price) });
        left -= take;
      }
      if (left > 0) throw new HttpError(`Not enough stock for ${med.rows[0].name}`, 409);
    }

    // 2. money
    const subtotal = money(lines.reduce((s, l) => s + l.qty * l.unit_price, 0));
    let discount = 0;
    if (redeem > 0) {
      const balance = await getBalance(c, subscriber.customer_id, pharmacyId);
      const problem = checkRedeem({ points: redeem, balance, billTotal: subtotal });
      if (problem) throw new HttpError(problem);
      discount = discountForPoints(redeem);
    }
    const total = money(subtotal - discount);

    // 3. save the bill
    const sale = await c.query(
      `INSERT INTO sales(pharmacy_id, staff_id, subtotal, discount, total, points_redeemed)
       VALUES($1,$2,$3,$4,$5,$6) RETURNING id`,
      [pharmacyId, user.id, subtotal, discount, total, redeem > 0 ? redeem : 0]
    );
    const saleId = sale.rows[0].id;
    for (const l of lines) {
      await c.query("INSERT INTO sale_items(sale_id, medicine_id, batch_id, qty, unit_price) VALUES($1,$2,$3,$4,$5)", [
        saleId, l.medicine_id, l.batch_id, l.qty, l.unit_price,
      ]);
    }

    // 4. points
    let earned = 0;
    let balance = null;
    if (subscriber) {
      const who = { customerId: subscriber.customer_id, pharmacyId, saleId };
      if (redeem > 0) await redeemPoints(c, { ...who, points: redeem });
      earned = await earnPoints(c, { ...who, net: total });
      await c.query("UPDATE sales SET points_earned=$1 WHERE id=$2", [earned, saleId]);
      balance = await getBalance(c, subscriber.customer_id, pharmacyId);
    }

    await audit(c, user.id, pharmacyId, "sale.create", { sale_id: saleId, total, redeem, earned });
    return { id: saleId, subtotal, discount, total, points_earned: earned, points_redeemed: redeem, balance };
  });
}

// whole bill return: put stock back, reverse points
export async function returnSale({ user, pharmacyId, saleId }) {
  return withTx(async (c) => {
    const s = (await c.query("SELECT status FROM sales WHERE id=$1 AND pharmacy_id=$2 FOR UPDATE", [saleId, pharmacyId])).rows[0];
    if (!s) throw new HttpError("Bill not found", 404);
    if (s.status === "returned") throw new HttpError("This bill is already returned", 409);

    const items = await c.query("SELECT batch_id, qty FROM sale_items WHERE sale_id=$1", [saleId]);
    for (const it of items.rows) {
      await c.query("UPDATE batches SET qty_remaining = qty_remaining + $1 WHERE id=$2", [it.qty, it.batch_id]);
    }
    await c.query("UPDATE sales SET status='returned', returned_at=now() WHERE id=$1", [saleId]);
    await reverseSalePoints(c, saleId);
    await audit(c, user.id, pharmacyId, "sale.return", { sale_id: Number(saleId) });
    return { id: Number(saleId) };
  });
}