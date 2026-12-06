import { z } from "zod";
import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { checkPassword, createSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";
import { homeFor } from "@/lib/roles";

const schema = z.object({ login: z.string().min(3), password: z.string().min(1) });

export const POST = route(null, async (req) => {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail("Enter your phone or email and password");

  const raw = parsed.data.login.trim();
  const login = raw.includes("@") ? raw.toLowerCase() : normalizePhone(raw);
  const r = await query("SELECT id, password_hash, role FROM users WHERE phone=$1 OR email=$1", [login]);
  const u = r.rows[0];

  // same message for wrong login and wrong password
  if (!u || !(await checkPassword(parsed.data.password, u.password_hash))) {
    return fail("Wrong login or password", 401);
  }
  await createSession(u.id);
  return ok({ home: homeFor(u.role) });
});