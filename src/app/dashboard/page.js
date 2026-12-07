import Link from "next/link";
import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import { listMedicines, TODAY_SQL } from "@/lib/stock";
import { liveSql } from "@/lib/pharmacy";

export default async function Overview() {
  const user = await requirePage(["owner", "staff"]);
  const pid = user.pharmacy_id;
  const [meds, exp, today, subs, notes, ph] = await Promise.all([
    listMedicines(pid),
    query(
      `SELECT COUNT(*) FILTER (WHERE expiry_date < ${TODAY_SQL})::int AS expired,
              COUNT(*) FILTER (WHERE expiry_date >= ${TODAY_SQL} AND expiry_date <= ${TODAY_SQL} + 30)::int AS soon
       FROM batches WHERE pharmacy_id = $1 AND qty_remaining > 0`, [pid]),
    query(
      `SELECT COALESCE(SUM(total), 0)::float8 AS total, COUNT(*)::int AS bills FROM sales
       WHERE pharmacy_id = $1 AND status = 'completed' AND (created_at AT TIME ZONE 'Asia/Dhaka')::date = ${TODAY_SQL}`, [pid]),
    query("SELECT COUNT(*)::int AS n FROM customer_subscriptions WHERE pharmacy_id=$1 AND status='active' AND expires_at > now()", [pid]),
    query(
      `SELECT id, kind, message, to_char(created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS at
       FROM notifications WHERE pharmacy_id = $1 AND customer_id IS NULL ORDER BY id DESC LIMIT 10`, [pid]),
    query(`SELECT verified, (${liveSql("p")}) AS live FROM pharmacies p WHERE id = $1`, [pid]),
  ]);
  const low = meds.filter((m) => m.status === "low").length;
  const out = meds.filter((m) => m.status === "out").length;
  const { verified, live } = ph.rows[0];

  const cards = [
    ["Sales today", `BDT ${today.rows[0].total.toFixed(2)} (${today.rows[0].bills} bills)`],
    ["Low stock", low], ["Out of stock", out],
    ["Expiring in 30 days", exp.rows[0].soon], ["Expired, still in stock", exp.rows[0].expired],
    ["Active subscribers", subs.rows[0].n],
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Overview</h1>
      {!verified && <p role="status" className="card mb-3">Waiting for admin approval. Customers cannot find you yet.</p>}
      {verified && !live && (
        <p role="alert" className="card mb-3">Your pharmacy is hidden from search. Pay the monthly plan in <Link href="/dashboard/billing" className="underline">Billing</Link>.</p>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {cards.map(([label, value]) => (
          <div key={label} className="card"><p className="text-sm">{label}</p><p className="text-xl font-bold">{value}</p></div>
        ))}
      </div>
      <h2 className="text-xl font-bold mb-2">Latest alerts</h2>
      <ul className="card">
        {notes.rows.map((n) => <li key={n.id} className="mb-1">{n.at}: {n.message}</li>)}
        {notes.rowCount === 0 && <li>No alerts yet.</li>}
      </ul>
    </div>
  );
}