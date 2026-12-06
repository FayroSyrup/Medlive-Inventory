import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePage } from "@/lib/guard";

// some links 404 until we build those pages in later commits
const links = [
  ["/dashboard", "Overview"],
  ["/dashboard/medicines", "Medicines and stock"],
  ["/dashboard/expiry", "Expiry"],
  ["/dashboard/sales/new", "New bill"],
  ["/dashboard/sales", "Bills"],
  ["/dashboard/subscribers", "Subscribers"],
  ["/dashboard/billing", "Billing"],
  ["/dashboard/settings", "Settings"],
];
const ownerOnly = ["/dashboard/billing", "/dashboard/settings"];

export default async function DashboardLayout({ children }) {
  const user = await requirePage(["owner", "staff"]);
  if (user.role === "owner" && !user.pharmacy_id) redirect("/setup-pharmacy");
  return (
    <div className="max-w-6xl mx-auto p-4 md:flex gap-6">
      <nav aria-label="Pharmacy" className="md:w-56 mb-4 md:mb-0">
        <ul className="flex md:block flex-wrap gap-2">
          {links
            .filter(([href]) => user.role === "owner" || !ownerOnly.includes(href))
            .map(([href, label]) => (
              <li key={href} className="md:mb-1">
                <Link href={href} className="block px-3 py-2 rounded hover:bg-blue-100">{label}</Link>
              </li>
            ))}
        </ul>
      </nav>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}