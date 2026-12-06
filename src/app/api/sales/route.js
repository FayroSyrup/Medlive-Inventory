import { z } from "zod";
import { route, ok, fail } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { createSale } from "@/lib/sales";
import { normalizePhone } from "@/lib/phone";

const schema = z.object({
  items: z.array(z.object({ medicine_id: z.coerce.number().int(), qty: z.coerce.number().int().min(1) })).min(1),
  phone: z.string().optional(),
  redeem_points: z.coerce.number().int().min(0).default(0),
  otp: z.string().optional(),
});

export const POST = route(["owner", "staff"], async (req, { user }) => {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;
  const sale = await createSale({
    user,
    pharmacyId: pharmacyIdOf(user),
    items: d.items,
    phone: d.phone ? normalizePhone(d.phone) : null,
    redeem: d.redeem_points,
    otp: d.otp,
  });
  return ok(sale, 201);
});