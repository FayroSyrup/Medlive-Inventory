import { route, ok } from "@/lib/api";
import { destroySession } from "@/lib/auth";

export const POST = route(null, async () => {
  await destroySession();
  return ok({ done: true });
});