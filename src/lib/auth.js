import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";

const COOKIE = "medlive_session";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export const hashPassword = (plain) => bcrypt.hash(plain, 10);
export const checkPassword = (plain, hash) => bcrypt.compare(plain, hash);

// put a signed token in an httpOnly cookie (javascript in the browser cannot read it)
export async function createSession(userId) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

// returns the logged in user from the database, or null
export async function getUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const r = await query(
      "SELECT id, name, email, phone, role, pharmacy_id FROM users WHERE id=$1",
      [payload.uid]
    );
    return r.rows[0] || null;
  } catch {
    return null; // bad or expired token
  }
}