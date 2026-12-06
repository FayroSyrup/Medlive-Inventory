import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";

export class HttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export const ok = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

// wraps every api handler.
// roles = list of allowed roles, or null for a public route.
// it checks login and role, and turns thrown errors into json
export function route(roles, handler) {
  return async (req, ctx) => {
    try {
      const user = await getUser();
      if (roles) {
        if (!user) return fail("Please log in", 401);
        if (!roles.includes(user.role)) return fail("You are not allowed to do this", 403);
      }
      const params = ctx?.params ? await ctx.params : {};
      return await handler(req, { user, params });
    } catch (e) {
      if (e instanceof HttpError) return fail(e.message, e.status);
      if (e.code === "23505") return fail("This record already exists", 409); // postgres unique error
      console.error(e);
      return fail("Server error", 500);
    }
  };
}