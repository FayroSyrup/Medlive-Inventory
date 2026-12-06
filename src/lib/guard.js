import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { homeFor } from "@/lib/roles";

// use in server pages and layouts. not logged in = login page. wrong role = own home page
export async function requirePage(roles) {
  const user = await getUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect(homeFor(user.role));
  return user;
}