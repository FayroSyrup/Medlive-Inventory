import { route, ok, fail } from "@/lib/api";
import { searchMedicine } from "@/lib/search";

// public route. no login needed
export const GET = route(null, async (req) => {
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") || "").trim();
  if (q.length < 2) return fail("Type at least 2 letters");
  const results = await searchMedicine({
    q,
    lat: parseFloat(sp.get("lat")),
    lng: parseFloat(sp.get("lng")),
    radiusKm: parseFloat(sp.get("radius")) || 5,
  });
  return ok({ results });
});