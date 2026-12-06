import { z } from "zod";
import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";

const schema = z.object({
  publish: z.boolean().optional(),
  reorder_level: z.coerce.number().int().min(0).optional(),
  name_bn: z.string().optional(),
});

// change public flag, reorder level or Bangla name
export const PATCH = route(["owner", "staff"], async (req, { user, params }) => {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;
  const r = await query(
    `UPDATE medicines SET publish = COALESCE($1, publish), reorder_level = COALESCE($2, reorder_level),
            name_bn = COALESCE($3, name_bn)
     WHERE id = $4 AND pharmacy_id = $5 RETURNING id`,
    [d.publish ?? null, d.reorder_level ?? null, d.name_bn ?? null, params.id, pharmacyIdOf(user)]
  );
  if (!r.rowCount) return fail("Medicine not found", 404);
  return ok({ saved: true });
});