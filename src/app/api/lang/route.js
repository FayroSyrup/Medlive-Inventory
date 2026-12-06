import { cookies } from "next/headers";
import { route, ok } from "@/lib/api";

export const POST = route(null, async (req) => {
  const { lang } = await req.json();
  (await cookies()).set("lang", lang === "en" ? "en" : "bn", { path: "/", maxAge: 60 * 60 * 24 * 365 });
  return ok({ lang });
});