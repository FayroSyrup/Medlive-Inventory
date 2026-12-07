import Link from "next/link";
import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import { getDict } from "@/lib/i18n";
import RegularList from "@/components/RegularList";
import CancelPlanButton from "@/components/CancelPlanButton";

export default async function AccountPage({ searchParams }) {
  const user = await requirePage(["customer"]);
  const sp = await searchParams;
  const t = await getDict();

  const subs = (await query(
    `SELECT s.id, s.pharmacy_id, p.name AS pharmacy_name,
            (s.status = 'active' AND s.expires_at > now()) AS is_active,
            to_char(s.expires_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS expires,
            (SELECT COALESCE(SUM(l.remaining), 0)::int FROM points_ledger l
              WHERE l.customer_id = s.customer_id AND l.pharmacy_id = s.pharmacy_id
                AND l.remaining > 0 AND l.expires_at > now()) AS points
     FROM customer_subscriptions s JOIN pharmacies p ON p.id = s.pharmacy_id
     WHERE s.customer_id = $1 AND s.status = 'active' ORDER BY s.id`,
    [user.id]
  )).rows;
  const items = (await query(
    "SELECT subscription_id, medicine_name, qty FROM regular_medicines WHERE subscription_id = ANY($1::int[]) ORDER BY id",
    [subs.map((s) => s.id)]
  )).rows;
  const history = (await query(
    `SELECT l.entry_type, l.points, p.name AS pharmacy_name,
            to_char(l.created_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS at,
            to_char(l.expires_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS expires
     FROM points_ledger l JOIN pharmacies p ON p.id = l.pharmacy_id
     WHERE l.customer_id = $1 ORDER BY l.id DESC LIMIT 30`,
    [user.id]
  )).rows;

  const notes = (await query(
    `SELECT message, to_char(created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS at
     FROM notifications WHERE customer_id = $1 ORDER BY id DESC LIMIT 5`, [user.id]
  )).rows;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{t["acct.title"]}</h1>
      {notes.length > 0 && (
        <section className="card mb-4">
          <h2 className="font-bold mb-2">{t["acct.reminders"]}</h2>
          <ul>{notes.map((n, i) => <li key={i}>{n.at}: {n.message}</li>)}</ul>
        </section>
      )}

      {sp?.paid === "1" && <p role="status" className="card mb-3">{t["acct.paid_ok"]}</p>}
      {sp?.paid === "cancelled" && <p role="status" className="card mb-3">{t["acct.paid_no"]}</p>}

      <h2 className="text-xl font-bold mb-2">{t["acct.plans"]}</h2>
      {subs.length === 0 && <p className="mb-4">{t["acct.empty"]}</p>}
      {subs.map((s) => (
        <section key={s.id} className="card mb-4">
          <h3 className="font-bold text-lg">{s.pharmacy_name}</h3>
          <p>{t["acct.expires"]}: {s.expires} {!s.is_active && <strong>({t["acct.expired"]})</strong>}</p>
          <p>{t["acct.points"]}: <strong>{s.points}</strong></p>
          <div className="my-2 flex gap-2">
            <Link href={`/subscribe/${s.pharmacy_id}`} className="btn">{t["acct.renew"]}</Link>
                        <CancelPlanButton id={s.id} label={t["acct.cancel"]} ask={t["acct.cancel_ask"]} />
          </div>
          {s.is_active && (
            <>
              <h4 className="font-bold mt-3 mb-2">{t["acct.regular"]}</h4>
              <RegularList
                subscriptionId={s.id}
                t={t}
                initial={items.filter((i) => i.subscription_id === s.id).map((i) => ({ medicine_name: i.medicine_name, qty: i.qty }))}
              />
            </>
          )}
        </section>
      ))}

      <h2 className="text-xl font-bold mb-2">{t["acct.history"]}</h2>
      <table className="table">
        <caption className="sr-only">{t["acct.history"]}</caption>
        <thead><tr><th>Date</th><th>Pharmacy</th><th>Type</th><th>{t["acct.points"]}</th><th>{t["acct.expires"]}</th></tr></thead>
        <tbody>
          {history.map((h, i) => (
            <tr key={i}>
              <td>{h.at}</td><td>{h.pharmacy_name}</td><td>{h.entry_type}</td>
              <td>{["redeem", "reverse"].includes(h.entry_type) ? "-" : "+"}{h.points}</td><td>{h.expires || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}