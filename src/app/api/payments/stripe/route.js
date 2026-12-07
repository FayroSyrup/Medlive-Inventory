import { z } from "zod";
import { query } from "@/lib/db";
import { route, ok, fail } from "@/lib/api";
import { getStripe } from "@/lib/stripe";
import { buildPaymentRequest } from "@/lib/payments";

const schema = z.object({ kind: z.string(), pharmacy_id: z.coerce.number().optional(), consent: z.boolean().optional() });

// starts a Stripe Checkout page (test mode)
export const POST = route(["owner", "customer"], async (req, { user }) => {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const pay = await buildPaymentRequest(user, parsed.data);

  const currency = (process.env.STRIPE_CURRENCY || "bdt").toLowerCase();
  const rate = currency === "usd" ? 1 / 120 : 1; // demo rate only
  const origin = new URL(req.url).origin;
  const home = user.role === "owner" ? "/dashboard/billing" : "/account";

  const r = await query(
    "INSERT INTO payments(kind, payer_id, pharmacy_id, amount, method) VALUES($1,$2,$3,$4,'card_test') RETURNING id",
    [pay.kind, user.id, pay.pharmacyId, pay.amount]
  );
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{
      quantity: 1,
      price_data: {
        currency,
        unit_amount: Math.round(pay.amount * rate * 100),
        product_data: { name: pay.kind === "pharmacy_fee" ? "Medlive pharmacy plan (1 month)" : "Medlive customer plan (1 month)" },
      },
    }],
    success_url: `${origin}/api/payments/stripe/return?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${home}?paid=cancelled`,
  });
  await query("UPDATE payments SET stripe_session_id=$1 WHERE id=$2", [session.id, r.rows[0].id]);
  return ok({ url: session.url });
});
