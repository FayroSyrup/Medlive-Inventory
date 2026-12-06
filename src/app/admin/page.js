import { query } from "@/lib/db";
import VerifyButton from "@/components/VerifyButton";

export default async function AdminPharmacies() {
  const rows = (await query(
    `SELECT p.id, p.name, p.license_no, p.area, p.verified, u.name AS owner, u.phone AS owner_phone,
            to_char(p.trial_ends_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS trial_end,
            to_char(p.paid_until AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS paid_until
     FROM pharmacies p JOIN users u ON u.id = p.owner_id ORDER BY p.verified, p.id`
  )).rows;
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Pharmacies</h1>
      <div className="overflow-x-auto">
        <table className="table">
          <caption className="sr-only">All pharmacies</caption>
          <thead><tr><th>Name</th><th>Licence</th><th>Area</th><th>Owner</th><th>Trial ends</th><th>Paid until</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.license_no}</td><td>{p.area}</td>
                <td>{p.owner} ({p.owner_phone})</td><td>{p.trial_end || "-"}</td><td>{p.paid_until || "-"}</td>
                <td>{p.verified ? "Approved" : "Waiting"}</td>
                <td><VerifyButton id={p.id} verified={p.verified} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}