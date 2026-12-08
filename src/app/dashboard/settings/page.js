import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import PharmacyForm from "@/components/PharmacyForm";
import StaffManager from "@/components/StaffManager";

export default async function SettingsPage() {
  const user = await requirePage(["owner"]);
  const pid = user.pharmacy_id;
  const p = (await query(
    "SELECT name, license_no, address, area, phone, lat, lng, visibility, verified FROM pharmacies WHERE id=$1", [pid]
  )).rows[0];
  const pending = (await query(
    "SELECT changes FROM pharmacy_change_requests WHERE pharmacy_id=$1 AND status='pending'", [pid]
  )).rows[0]?.changes || null;
  const staff = (await query("SELECT id, name, phone FROM users WHERE pharmacy_id=$1 AND role='staff' ORDER BY id", [pid])).rows;
  const { verified, ...details } = p;
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Settings</h1>
      <PharmacyForm initial={details} pending={pending} verified={verified} />
      <StaffManager staff={staff} />
    </div>
  );
}