import { requirePage } from "@/lib/guard";
import { listMedicines } from "@/lib/stock";
import MedicineManager from "@/components/MedicineManager";

export default async function MedicinesPage() {
  const user = await requirePage(["owner", "staff"]);
  const medicines = await listMedicines(user.pharmacy_id);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Medicines and stock</h1>
      <MedicineManager medicines={medicines} />
    </div>
  );
}