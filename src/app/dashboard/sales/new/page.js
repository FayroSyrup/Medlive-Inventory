import { requirePage } from "@/lib/guard";
import { listMedicines } from "@/lib/stock";
import Pos from "@/components/Pos";

export default async function NewBillPage() {
  const user = await requirePage(["owner", "staff"]);
  const medicines = await listMedicines(user.pharmacy_id);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">New bill</h1>
      <Pos medicines={medicines} />
    </div>
  );
}