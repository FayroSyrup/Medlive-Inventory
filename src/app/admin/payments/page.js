import { query } from "@/lib/db";
import PaymentActions from "@/components/PaymentActions";

export default async function AdminPayments() {
  const rows = (await query(
    `SELECT pay.id, pay.kind, pay.amount, pay.method, pay.trx_id, pay.status, u.name AS payer, u.phone, ph.name AS pharmacy,
            to_char(pay.created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD HH24:MI') AS at
     FROM payments pay JOIN users u ON u.id = pay.payer_id JOIN pharmacies ph ON ph.id = pay.pharmacy_id
     ORDER BY (pay.status = 'pending') DESC, pay.id DESC LIMIT 100`
  )).rows;
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Payments</h1>
      <p className="mb-3">Confirm only after you see the money in the Medlive wallet or cash box.</p>
      <div className="overflow-x-auto">
        <table className="table">
          <caption className="sr-only">All payments</caption>
          <thead><tr><th>Date</th><th>Type</th><th>Payer</th><th>Pharmacy</th><th>Amount</th><th>Method</th><th>Transaction</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.at}</td><td>{r.kind === "pharmacy_fee" ? "Pharmacy" : "Customer"}</td><td>{r.payer} ({r.phone})</td>
                <td>{r.pharmacy}</td><td>{r.amount}</td><td>{r.method}</td><td>{r.trx_id || "-"}</td><td>{r.status}</td>
                <td>{r.status === "pending" && <PaymentActions id={r.id} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}