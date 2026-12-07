import { query } from "@/lib/db";
import { HttpError } from "@/lib/api";
import { PRICES } from "@/lib/plans";
import { liveSql } from "@/lib/pharmacy";

// checks who may pay for what, and returns the amount. used by manual and card payments
export async function buildPaymentRequest(user, body) {
  if (body.kind === "pharmacy_fee") {
    if (user.role !== "owner") throw new HttpError("Only the owner can pay the pharmacy fee", 403);
    if (!user.pharmacy_id) throw new HttpError("Set up your pharmacy first");
    return { kind: "pharmacy_fee", pharmacyId: user.pharmacy_id, amount: PRICES.pharmacy_fee };
  }
  if (body.kind === "customer_plan") {
    if (user.role !== "customer") throw new HttpError("Only customers can buy the monthly plan", 403);
    if (!body.consent) throw new HttpError("Please accept the consent to continue");
    const pharmacyId = Number(body.pharmacy_id);
    const found = await query(`SELECT 1 FROM pharmacies p WHERE p.id=$1 AND ${liveSql("p")}`, [pharmacyId]);
    if (!found.rowCount) throw new HttpError("This pharmacy is not available", 404);
    return { kind: "customer_plan", pharmacyId, amount: PRICES.customer_plan };
  }
  throw new HttpError("Unknown payment type");
}

// call inside a transaction (withTx). safe to call twice for the same payment
export async function confirmPayment(c, paymentId) {
  const p = (await c.query("SELECT * FROM payments WHERE id=$1 FOR UPDATE", [paymentId])).rows[0];
  if (!p) throw new HttpError("Payment not found", 404);
  if (p.status === "confirmed") return p;
  if (p.status === "rejected") throw new HttpError("This payment was rejected", 409);
  await c.query("UPDATE payments SET status='confirmed', confirmed_at=now() WHERE id=$1", [paymentId]);

  if (p.kind === "pharmacy_fee") {
    // the new month starts when the trial or the paid period ends (or now if both are over)
    await c.query(
      `UPDATE pharmacies
       SET paid_until = GREATEST(now(), COALESCE(paid_until, now()), COALESCE(trial_ends_at, now())) + interval '1 month'
       WHERE id=$1`,
      [p.pharmacy_id]
    );
  } else {
    await c.query(
      `INSERT INTO customer_subscriptions(customer_id, pharmacy_id, consent_at, expires_at)
       VALUES ($1, $2, now(), now() + interval '1 month')
       ON CONFLICT (customer_id, pharmacy_id) DO UPDATE SET
         consent_at = CASE WHEN customer_subscriptions.status = 'cancelled' THEN now() ELSE customer_subscriptions.consent_at END,
         expires_at = CASE WHEN customer_subscriptions.status = 'active'
                           THEN GREATEST(now(), customer_subscriptions.expires_at) ELSE now() END + interval '1 month',
         status = 'active'`,
      [p.payer_id, p.pharmacy_id]
    );
  }
  return p;
}