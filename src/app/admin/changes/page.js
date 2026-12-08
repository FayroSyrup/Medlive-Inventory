import { query } from "@/lib/db";
import ChangeActions from "@/components/ChangeActions";

const label = { name: "Name", license_no: "Licence number", address: "Address", area: "Area", phone: "Phone", lat: "Latitude", lng: "Longitude" };
const show = (k, v) => (k === "lat" || k === "lng" ? Number(v).toFixed(5) : String(v));

export default async function AdminChanges() {
  const rows = (await query(
    `SELECT c.id, c.changes, p.name AS pharmacy, p.license_no, p.address, p.area, p.phone, p.lat, p.lng, u.name AS requester,
            to_char(c.created_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD HH24:MI') AS at
     FROM pharmacy_change_requests c
     JOIN pharmacies p ON p.id = c.pharmacy_id
     JOIN users u ON u.id = c.requested_by
     WHERE c.status = 'pending' ORDER BY c.id`
  )).rows;
  const current = (r, k) => (k === "name" ? r.pharmacy : r[k]);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Detail change requests</h1>
      {rows.length === 0 && <p>No request is waiting.</p>}
      {rows.map((r) => (
        <section key={r.id} className="card mb-4">
          <h2 className="font-bold">{r.pharmacy} <span className="text-sm font-normal">asked by {r.requester} on {r.at}</span></h2>
          <table className="table my-2">
            <caption className="sr-only">Requested changes</caption>
            <thead><tr><th>Field</th><th>Now</th><th>Requested</th></tr></thead>
            <tbody>
              {Object.entries(r.changes).map(([k, v]) => (
                <tr key={k}><td>{label[k]}</td><td>{show(k, current(r, k))}</td><td><strong>{show(k, v)}</strong></td></tr>
              ))}
            </tbody>
          </table>
          <ChangeActions id={r.id} />
        </section>
      ))}
    </div>
  );
}