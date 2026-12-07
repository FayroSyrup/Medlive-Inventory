import { pool } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { findSubscriber } from "@/lib/loyalty";
import { sendRedeemOtp } from "@/lib/otp";
import { normalizePhone } from "@/lib/phone";
import { audit } from "@/lib/audit";

// sends the redeem code to the customer's phone
export const POST = route(["owner", "staff"], async (req, { user }) => {
  const pid = pharmacyIdOf(user);
  const { phone: raw } = await req.json();
  const phone = normalizePhone(raw);
  const s = await findSubscriber(pool, pid, phone);
  if (!s) return fail("No active subscriber with this phone number", 404);
  const code = await sendRedeemOtp(pool, s.customer_id, phone, pid);
  await audit(null, user.id, pid, "otp.sent", { customer_id: s.customer_id });
  // in development the code is returned so you can test without SMS. never in production
    return ok({ sent: true, dev_code: process.env.NODE_ENV === "production" && process.env.SHOW_DEV_OTP !== "true" ? undefined : code });
});