import { NextResponse } from "next/server";
import { withTx } from "@/lib/db";
import { route } from "@/lib/api";
import { getStripe } from "@/lib/stripe";
import { confirmPayment } from "@/lib/payments";

// Stripe sends the user back here. we ask Stripe if it was really paid, then confirm
export const GET = route(["owner", "customer"], async (req, { user }) => {
  const url = new URL(req.url);
  const home = user.role === "owner" ? "/dashboard/billing" : "/account";
  const session = await getStripe().checkout.sessions.retrieve(url.searchParams.get("session_id"));

  if (session.payment_status !== "paid") {
    return NextResponse.redirect(new URL(`${home}?paid=cancelled`, url.origin));
  }
  await withTx(async (c) => {
    // the payment must belong to the logged in user
    const p = await c.query("SELECT id FROM payments WHERE stripe_session_id=$1 AND payer_id=$2", [session.id, user.id]);
    if (p.rowCount) await confirmPayment(c, p.rows[0].id);
  });
  return NextResponse.redirect(new URL(`${home}?paid=1`, url.origin));
});
