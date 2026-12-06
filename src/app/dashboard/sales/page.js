import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import ReturnButton from "@/components/ReturnButton";

export default async function SalesPage() {
  const user = await requirePage(["owner", "staff"]);
  const rows = (await query(
    `SELECT id, subtotal::float8 AS subtotal, discount::float8 AS discount, total::float8 AS total,
            points_earned, points_redeemed, status,
            to_char(created_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD HH24:MI') AS at
     FROM sales WHERE pharmacy_id = $1 ORDER BY id DESC LIMIT 50`,
    [user.pharmacy_id]
  )).rows;
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Bills</h1>
      <div className="overflow-x-auto">
        <table className="table">
          <caption className="sr-only">Last 50 bills</caption>
          <thead><tr><th>No</th><th>Date</th><th>Total</th><th>Discount</th><th>Points earned</th><th>Points used</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td>#{s.id}</td><td>{s.at}</td><td>{s.total.toFixed(2)}</td><td>{s.discount.toFixed(2)}</td>
                <td>{s.points_earned}</td><td>{s.points_redeemed}</td><td>{s.status}</td>
                <td>{user.role === "owner" && s.status === "completed" && <ReturnButton id={s.id} />}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8}>No bills yet.</td></tr>}
          </tbody>
        </table>
      </div>
      {user.role === "staff" && <p className="mt-3 text-sm">Only the owner can return a bill.</p>}
    </div>
  );
}