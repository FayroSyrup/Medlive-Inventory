import { route, ok } from "@/lib/api";
import { pharmacyIdOf } from "@/lib/pharmacy";
import { returnSale } from "@/lib/sales";

// owner only: returns are a fraud risk (R2), so staff cannot do them alone
export const POST = route(["owner"], async (req, { user, params }) => {
  const r = await returnSale({ user, pharmacyId: pharmacyIdOf(user), saleId: params.id });
  return ok(r);
});