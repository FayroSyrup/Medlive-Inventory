import Link from "next/link";
import { requirePage } from "@/lib/guard";

export default async function AdminLayout({ children }) {
  await requirePage(["admin"]);
  return (
    <div className="max-w-6xl mx-auto p-4">
      <nav aria-label="Admin" className="flex gap-4 mb-4">
        <Link href="/admin">Pharmacies</Link>
        <Link href="/admin/changes">Detail changes</Link>
        <Link href="/admin/payments">Payments</Link>
      </nav>
      {children}
    </div>
  );
}