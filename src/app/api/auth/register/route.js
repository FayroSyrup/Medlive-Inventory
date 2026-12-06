import { z } from "zod";
import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { hashPassword, createSession } from "@/lib/auth";
import { normalizePhone, isBdPhone } from "@/lib/phone";
import { homeFor } from "@/lib/roles";

const schema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["customer", "owner"]), // staff are created by owners, admin by seed script
});

export const POST = route(null, async (req) => {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;

  const phone = normalizePhone(d.phone);
  if (!isBdPhone(phone)) return fail("Enter a valid Bangladesh mobile number");
  const email = d.email ? d.email.toLowerCase() : null;

  const exists = await query("SELECT 1 FROM users WHERE phone=$1 OR email=$2", [phone, email]);
  if (exists.rowCount) return fail("This phone or email is already used", 409);

  const r = await query(
    "INSERT INTO users(name, email, phone, password_hash, role) VALUES($1,$2,$3,$4,$5) RETURNING id",
    [d.name, email, phone, await hashPassword(d.password), d.role]
  );
  await createSession(r.rows[0].id);
  return ok({ home: homeFor(d.role) }, 201);
});