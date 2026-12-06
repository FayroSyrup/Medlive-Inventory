import { notFound } from "next/navigation";
import { requirePage } from "@/lib/guard";
import { query } from "@/lib/db";
import { getDict } from "@/lib/i18n";
import { liveSql } from "@/lib/pharmacy";
import PayForm from "@/components/PayForm";

export default async function SubscribePage({ params }) {
  const { id } = await params;
  await requirePage(["customer"]);
  if (!/^\d+$/.test(id)) notFound();
  const t = await getDict();
  const p = (await query(`SELECT p.id, p.name, p.area FROM pharmacies p WHERE p.id=$1 AND ${liveSql("p")}`, [id])).rows[0];
  if (!p) notFound();

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-2">{t["sub.title"]} {p.name}</h1>
      <p className="mb-1">{p.area}</p>
      <p className="font-bold mb-2">{t["sub.price"]}</p>
      <p className="mb-4">{t["sub.benefits"]}</p>
      <PayForm kind="customer_plan" pharmacyId={p.id} amount={99} needConsent t={t} />
    </div>
  );
}