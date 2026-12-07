import { getUser } from "@/lib/auth";
import { getDict } from "@/lib/i18n";
import SearchClient from "@/components/SearchClient";

export default async function SearchPage() {
  const user = await getUser();
  const t = await getDict();
  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">{t["search.title"]}</h1>
      <SearchClient t={t} isCustomer={user?.role === "customer"} />
    </div>
  );
}