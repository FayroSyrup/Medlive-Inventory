import { route, ok } from "@/lib/api";

export const GET = route(null, async (req, { user }) => ok({ user }));