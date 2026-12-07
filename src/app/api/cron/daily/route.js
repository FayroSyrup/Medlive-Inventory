import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { TODAY_SQL } from "@/lib/stock";
import { sendSms } from "@/lib/sms";

// Vercel calls this daily and sends "Authorization: Bearer <CRON_SECRET>"
export const GET = route(null, async (req) => {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return fail("Not allowed", 401);
  let expiry = 0;
  let refill = 0;

  // 1. expiry alerts
  const batches = await query(
    `SELECT b.id, b.pharmacy_id, b.batch_no, b.qty_remaining, m.name, u.phone AS owner_phone,
            (b.expiry_date - ${TODAY_SQL}) AS days_left
     FROM batches b
     JOIN medicines m ON m.id = b.medicine_id
     JOIN pharmacies p ON p.id = b.pharmacy_id
     JOIN users u ON u.id = p.owner_id
     WHERE b.qty_remaining > 0 AND b.expiry_date <= ${TODAY_SQL} + 90`
  );
  for (const b of batches.rows) {
    const kind = b.days_left < 0 ? "expired" : b.days_left <= 30 ? "expiry_30" : b.days_left <= 60 ? "expiry_60" : "expiry_90";
    const msg = `${b.name} batch ${b.batch_no}: ${b.qty_remaining} left, ` +
      (b.days_left < 0 ? "already expired. Remove it from sale." : `expires in ${b.days_left} days.`);
    const r = await query(
      "INSERT INTO notifications(pharmacy_id, kind, batch_id, message) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",
      [b.pharmacy_id, kind, b.id, msg]
    );
    if (r.rowCount) {
      expiry++;
      // SMS only for the urgent windows to keep the SMS cost low
      if (kind === "expiry_30" || kind === "expired") await sendSms(b.owner_phone, msg);
    }
  }

  // 2. refill reminders: every 30 days for active subscribers who saved a medicine list
  const subs = await query(
    `SELECT s.id, s.customer_id, s.pharmacy_id, u.phone, p.name AS pharmacy_name
     FROM customer_subscriptions s
     JOIN users u ON u.id = s.customer_id
     JOIN pharmacies p ON p.id = s.pharmacy_id
     WHERE s.status = 'active' AND s.expires_at > now()
       AND COALESCE(s.last_reminded_at, s.started_at) <= now() - interval '30 days'
       AND EXISTS (SELECT 1 FROM regular_medicines r WHERE r.subscription_id = s.id)`
  );
  for (const s of subs.rows) {
    const msg = `Time to refill your regular medicines at ${s.pharmacy_name}. They are kept ready for you. / ${s.pharmacy_name} এ আপনার নিয়মিত ওষুধ নেওয়ার সময় হয়েছে। ওষুধ প্রস্তুত রাখা হয়েছে।`;
    await query("INSERT INTO notifications(pharmacy_id, customer_id, kind, message) VALUES($1,$2,'refill',$3)", [s.pharmacy_id, s.customer_id, msg]);
    await query("UPDATE customer_subscriptions SET last_reminded_at = now() WHERE id=$1", [s.id]);
    await sendSms(s.phone, msg);
    refill++;
  }
  return ok({ expiry, refill });
});