import { pool } from "@/lib/db";
import { route, ok } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { findSubscriber, getBalance } from "@/lib/loyalty";
import { normalizePhone } from "@/lib/phone";

// counter staff type the customer's phone. we only show name and points, nothing else
export const GET = route(["owner", "staff"], async (req, { user }) => {
  const pid = pharmacyIdOf(user);
  const phone = normalizePhone(new URL(req.url).searchParams.get("phone"));
  const s = await findSubscriber(pool, pid, phone);
  if (!s) return ok({ found: false });
  return ok({ found: true, name: s.name, balance: await getBalance(pool, s.customer_id, pid) });
});