import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import RequestForm from "@/components/RequestForm";
import DeleteRequestButton from "@/components/DeleteRequestButton";

export default async function RequestPage() {
  const user = await requirePage(["customer"]);
  const mine = (await query(
    `SELECT id, note, (photo IS NOT NULL) AS has_photo, to_char(created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD HH24:MI') AS at
     FROM medicine_requests WHERE customer_id = $1 ORDER BY id DESC LIMIT 20`,
    [user.id]
  )).rows;
  const replies = (await query(
    `SELECT rp.request_id, rp.message, p.name, p.phone, p.address, p.lat, p.lng
     FROM request_replies rp JOIN pharmacies p ON p.id = rp.pharmacy_id
     WHERE rp.request_id = ANY($1::int[]) ORDER BY rp.id`,
    [mine.map((m) => m.id)]
  )).rows;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Ask nearby pharmacies</h1>
      <RequestForm />

      <h2 className="text-xl font-bold mb-2">My requests</h2>
      {mine.length === 0 && <p>No request yet.</p>}
      {mine.map((m) => (
        <section key={m.id} className="card mb-3">
          <p className="text-sm">{m.at}</p>
          {m.note && <p className="font-bold">{m.note}</p>}
          {m.has_photo && <img src={`/api/requests/${m.id}/photo`} alt="My medicine" className="thumb my-2" />}
          <h3 className="font-bold mt-2">Replies</h3>
          {replies.filter((r) => r.request_id === m.id).map((r, i) => (
            <div key={i} className="mb-2">
              <p><strong>{r.name}</strong>: {r.message}</p>
              <p className="text-sm">{r.address}</p>
              <div className="flex flex-wrap gap-2 mt-1">
                <a href={`tel:${r.phone}`} className="btn btn-light">Call {r.phone}</a>
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}`} target="_blank" rel="noreferrer" className="btn btn-light">Directions</a>
              </div>
            </div>
          ))}
          {replies.every((r) => r.request_id !== m.id) && <p>No reply yet.</p>}
          <div className="mt-2"><DeleteRequestButton id={m.id} /></div>
        </section>
      ))}
    </div>
  );
}