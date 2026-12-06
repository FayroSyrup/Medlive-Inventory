import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import PharmacyForm from "@/components/PharmacyForm";
import StaffManager from "@/components/StaffManager";

export default async function SettingsPage() {
  const user = await requirePage(["owner"]);
  const p = (await query(
    "SELECT name, license_no, address, area, phone, lat, lng, visibility FROM pharmacies WHERE id=$1",
    [user.pharmacy_id]
  )).rows[0];
  const staff = (await query("SELECT id, name, phone FROM users WHERE pharmacy_id=$1 AND role='staff' ORDER BY id", [
    user.pharmacy_id,
  ])).rows;
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Settings</h1>
      <PharmacyForm initial={p} />
      <StaffManager staff={staff} />
    </div>
  );
}