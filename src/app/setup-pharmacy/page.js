import { redirect } from "next/navigation";
import { requirePage } from "@/lib/guard";
import PharmacyForm from "@/components/PharmacyForm";

export default async function SetupPage() {
  const user = await requirePage(["owner"]);
  if (user.pharmacy_id) redirect("/dashboard");
  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-2">Set up your pharmacy</h1>
      <p className="mb-4">An admin checks your licence before customers can find you.</p>
      <PharmacyForm isNew />
    </div>
  );
}