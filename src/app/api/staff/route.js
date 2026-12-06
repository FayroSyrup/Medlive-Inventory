import { z } from "zod";
import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { hashPassword } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { normalizePhone, isBdPhone } from "@/lib/phone";

const schema = z.object({
  name: z.string().min(2),
  phone: z.string(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const GET = route(["owner"], async (req, { user }) => {
  const r = await query("SELECT id, name, phone FROM users WHERE pharmacy_id=$1 AND role='staff' ORDER BY id", [
    pharmacyIdOf(user),
  ]);
  return ok({ staff: r.rows });
});

// owner makes a login for a sales staff member
export const POST = route(["owner"], async (req, { user }) => {
  const pid = pharmacyIdOf(user);
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;
  const phone = normalizePhone(d.phone);
  if (!isBdPhone(phone)) return fail("Enter a valid Bangladesh mobile number");

  const r = await query(
    "INSERT INTO users(name, phone, password_hash, role, pharmacy_id) VALUES($1,$2,$3,'staff',$4) RETURNING id",
    [d.name, phone, await hashPassword(d.password), pid]
  );
  await audit(null, user.id, pid, "staff.create", { staff_id: r.rows[0].id });
  return ok({ id: r.rows[0].id }, 201);
});