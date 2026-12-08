import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import { liveSql } from "@/lib/pharmacy";
import RequestReply from "@/components/RequestReply";

export default async function RequestsPage() {
  const user = await requirePage(["owner", "staff"]);
  const rows = (await query(
    `SELECT r.id, r.note, (r.photo IS NOT NULL) AS has_photo,
            ST_Distance(p.location, r.location)::float8 AS dist,
            to_char(r.created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD HH24:MI') AS at,
            (SELECT rp.message FROM request_replies rp WHERE rp.request_id = r.id AND rp.pharmacy_id = p.id) AS my_reply
     FROM pharmacies p
     JOIN medicine_requests r ON r.status = 'open' AND r.created_at > now() - interval '3 days'
          AND ST_DWithin(p.location, r.location, 10000)
     WHERE p.id = $1 AND ${liveSql("p")}
     ORDER BY r.id DESC LIMIT 50`,
    [user.pharmacy_id]
  )).rows;
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-2">Medicine requests</h1>
      <p className="mb-4">Customers within 10 km are looking for these medicines. Requests older than 3 days are hidden. Customer names and phones are not shown.</p>
      {rows.length === 0 && <p>No open request near you.</p>}
      {rows.map((r) => (
        <section key={r.id} className="card mb-3">
          <p className="text-sm">{r.at} | {(r.dist / 1000).toFixed(1)} km away</p>
          {r.note && <p className="font-bold">{r.note}</p>}
          {r.has_photo && <img src={`/api/requests/${r.id}/photo`} alt="Requested medicine" className="thumb my-2" />}
          <RequestReply id={r.id} existing={r.my_reply} />
        </section>
      ))}
    </div>
  );
}