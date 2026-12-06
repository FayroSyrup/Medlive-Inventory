import { requirePage } from "@/lib/guard";

export default async function AccountLayout({ children }) {
  await requirePage(["customer"]);
  return <div className="max-w-4xl mx-auto p-4">{children}</div>;
}