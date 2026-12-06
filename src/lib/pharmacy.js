import { HttpError } from "@/lib/api";

// the pharmacy of an owner or staff user
export function pharmacyIdOf(user) {
  if (!user.pharmacy_id) throw new HttpError("Set up your pharmacy first");
  return user.pharmacy_id;
}

// SQL test for "this pharmacy can appear to customers":
// verified, and inside the free trial or paid period plus 7 days grace
export const liveSql = (a = "p") =>
  `(${a}.verified AND now() <= GREATEST(
      COALESCE(${a}.trial_ends_at, '-infinity'::timestamptz),
      COALESCE(${a}.paid_until, '-infinity'::timestamptz)) + interval '7 days')`;