import { requirePage } from "@/lib/guard";
import { listExpiry } from "@/lib/stock";
import WriteOffButton from "@/components/WriteOffButton";

const groups = [
  ["Expired: remove from sale now", (d) => d < 0],
  ["Expires in 30 days or less: sell first or return to supplier", (d) => d >= 0 && d <= 30],
  ["Expires in 31 to 60 days", (d) => d > 30 && d <= 60],
  ["Expires in 61 to 90 days", (d) => d > 60],
];

export default async function ExpiryPage() {
  const user = await requirePage(["owner", "staff"]);
  const rows = await listExpiry(user.pharmacy_id);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Expiry dashboard</h1>
      {groups.map(([title, test]) => {
        const items = rows.filter((r) => test(r.days_left));
        return (
          <section key={title} className="card mb-4">
            <h2 className="font-bold mb-2">{title} ({items.length})</h2>
            {items.length === 0 ? <p>Nothing here.</p> : (
              <div className="overflow-x-auto">
                <table className="table">
                  <caption className="sr-only">{title}</caption>
                  <thead><tr><th>Medicine</th><th>Batch</th><th>Quantity</th><th>Expiry date</th><th>Days left</th><th></th></tr></thead>
                  <tbody>
                    {items.map((r) => (
                      <tr key={r.id}>
                        <td>{r.name} {r.strength}</td><td>{r.batch_no}</td><td>{r.qty}</td><td>{r.expiry}</td>
                        <td>{r.days_left < 0 ? `expired ${-r.days_left} days ago` : r.days_left}</td>
                        <td><WriteOffButton id={r.id} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}