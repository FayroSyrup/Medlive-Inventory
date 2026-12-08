import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePage } from "@/lib/guard";

// the Medicine requests page is built in commit 35
const links = [
  ["/dashboard", "Overview"],
  ["/dashboard/medicines", "Medicines and stock"],
  ["/dashboard/expiry", "Expiry"],
  ["/dashboard/sales/new", "New bill"],
  ["/dashboard/sales", "Bills"],
  ["/dashboard/requests", "Medicine requests"],
  ["/dashboard/subscribers", "Subscribers"],
  ["/dashboard/documents", "Documents"],
  ["/dashboard/billing", "Billing"],
  ["/dashboard/settings", "Settings"],
];
const ownerOnly = ["/dashboard/documents", "/dashboard/billing", "/dashboard/settings"];

export default async function DashboardLayout({ children }) {
  const user = await requirePage(["owner", "staff"]);
  if (user.role === "owner" && !user.pharmacy_id) redirect("/setup-pharmacy");
  return (
    <div className="max-w-6xl mx-auto p-4 md:flex gap-6">
      <nav aria-label="Pharmacy" className="md:w-60 mb-4 md:mb-0 md:shrink-0">
        <ul className="sidebar flex md:block flex-wrap gap-1">
          {links
            .filter(([href]) => user.role === "owner" || !ownerOnly.includes(href))
            .map(([href, label]) => (
              <li key={href}><Link href={href} className="side-link">{label}</Link></li>
            ))}
        </ul>
      </nav>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}