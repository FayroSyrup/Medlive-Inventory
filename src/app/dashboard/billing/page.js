import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import { getDict } from "@/lib/i18n";
import { liveSql } from "@/lib/pharmacy";
import PayForm from "@/components/PayForm";

export default async function BillingPage({ searchParams }) {
  const user = await requirePage(["owner"]);
  const sp = await searchParams;
  const t = await getDict("en");
  const p = (await query(
    `SELECT to_char(trial_ends_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS trial_end,
            to_char(paid_until AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS paid_until,
            verified, (${liveSql("p")}) AS live
     FROM pharmacies p WHERE id=$1`, [user.pharmacy_id]
  )).rows[0];
  const pays = (await query(
    `SELECT id, amount, method, trx_id, status, to_char(created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD HH24:MI') AS at
     FROM payments WHERE payer_id=$1 AND kind='pharmacy_fee' ORDER BY id DESC LIMIT 20`, [user.id]
  )).rows;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Billing</h1>
      {sp?.paid === "1" && <p role="status" className="card mb-3">Payment received. Thank you.</p>}
      {sp?.paid === "cancelled" && <p role="status" className="card mb-3">Payment was cancelled.</p>}
      <div className="card mb-4">
        <p>Plan: BDT 1,499 per month. The first month is free after approval. No commission on sales.</p>
        <p>Approved by admin: <strong>{p.verified ? "Yes" : "Not yet"}</strong></p>
        <p>Free trial ends: <strong>{p.trial_end || "starts after approval"}</strong></p>
        <p>Paid until: <strong>{p.paid_until || "-"}</strong></p>
        <p>Visible to customers now: <strong>{p.live ? "Yes" : "No"}</strong> (hidden 7 days after the paid period ends)</p>
      </div>
      <h2 className="text-xl font-bold mb-2">Pay for one month</h2>
      <PayForm kind="pharmacy_fee" amount={1499} t={t} />
      <h2 className="text-xl font-bold mt-6 mb-2">My payments</h2>
      <table className="table">
        <caption className="sr-only">Payment history</caption>
        <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Transaction</th><th>Status</th></tr></thead>
        <tbody>
          {pays.map((x) => <tr key={x.id}><td>{x.at}</td><td>{x.amount}</td><td>{x.method}</td><td>{x.trx_id || "-"}</td><td>{x.status}</td></tr>)}
          {pays.length === 0 && <tr><td colSpan={5}>No payment yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}