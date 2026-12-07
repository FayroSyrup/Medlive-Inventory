import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";

export default async function SubscribersPage() {
  const user = await requirePage(["owner", "staff"]);
  const pid = user.pharmacy_id;

  const subs = (await query(
    `SELECT s.id, u.name, u.phone,
            to_char(s.expires_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS expires,
            to_char((COALESCE(s.last_reminded_at, s.started_at) AT TIME ZONE 'Asia/Dhaka') + interval '30 days', 'YYYY-MM-DD') AS next_refill,
            (SELECT COALESCE(SUM(l.remaining), 0)::int FROM points_ledger l
              WHERE l.customer_id = s.customer_id AND l.pharmacy_id = s.pharmacy_id
                AND l.remaining > 0 AND l.expires_at > now()) AS points
     FROM customer_subscriptions s JOIN users u ON u.id = s.customer_id
     WHERE s.pharmacy_id = $1 AND s.status = 'active' AND s.expires_at > now()
     ORDER BY s.expires_at`, [pid]
  )).rows;
  // regular lists are shown only to the pharmacy the customer chose
  const items = (await query(
    "SELECT subscription_id, medicine_name, qty FROM regular_medicines WHERE subscription_id = ANY($1::int[]) ORDER BY id",
    [subs.map((s) => s.id)]
  )).rows;

  let week = null;
  let logs = [];
  if (user.role === "owner") {
    week = (await query(
      `SELECT COALESCE(SUM(points) FILTER (WHERE entry_type = 'earn'), 0)::int AS earned,
              COALESCE(SUM(points) FILTER (WHERE entry_type = 'redeem'), 0)::int AS redeemed,
              COALESCE(SUM(points) FILTER (WHERE entry_type = 'reverse'), 0)::int AS reversed
       FROM points_ledger WHERE pharmacy_id = $1 AND created_at > now() - interval '7 days'`, [pid]
    )).rows[0];
    logs = (await query(
      `SELECT a.action, a.detail::text AS detail, u.name AS actor,
              to_char(a.created_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD HH24:MI') AS at
       FROM audit_log a LEFT JOIN users u ON u.id = a.actor_id
       WHERE a.pharmacy_id = $1 ORDER BY a.id DESC LIMIT 20`, [pid]
    )).rows;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Subscribers</h1>
      {week && (
        <section className="card mb-4">
          <h2 className="font-bold mb-1">Points in the last 7 days</h2>
          <p>Earned {week.earned} | Used {week.redeemed} | Taken back on returns {week.reversed}</p>
          <p className="text-sm">Check this every week. A sudden jump in earned points with no matching sales is a warning.</p>
        </section>
      )}
      {subs.length === 0 && <p>No active subscribers yet.</p>}
      {subs.map((s) => (
        <section key={s.id} className="card mb-3">
          <h2 className="font-bold">{s.name} ({s.phone})</h2>
          <p>Plan until {s.expires} | Points {s.points} | Next refill about {s.next_refill}</p>
          <p className="mt-1 font-bold text-sm">Keep ready:</p>
          <ul className="list-disc ml-6">
            {items.filter((i) => i.subscription_id === s.id).map((i, k) => <li key={k}>{i.medicine_name} x {i.qty}</li>)}
            {items.every((i) => i.subscription_id !== s.id) && <li>No list saved.</li>}
          </ul>
        </section>
      ))}
      {logs.length > 0 && (
        <section className="mt-6">
          <h2 className="text-xl font-bold mb-2">Recent activity (audit log)</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <caption className="sr-only">Audit log</caption>
              <thead><tr><th>Time</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead>
              <tbody>{logs.map((l, i) => <tr key={i}><td>{l.at}</td><td>{l.actor}</td><td>{l.action}</td><td className="text-sm">{l.detail}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}