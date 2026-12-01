import type Stripe from "stripe";
import { stripeClient } from "./billing";
import { updateDb } from "./db";
import { ONE_TIME_CENTS } from "./plans";

// The one-time option: pay once, get one full competitor report and its full
// AI SEO audit, with no subscription and no monitoring.

export class OneTimeError extends Error {}

export async function createOneTimeCheckoutUrl(args: {
  userId: string;
  email: string;
  reportId: string;
  companyName: string;
  origin: string;
}): Promise<string> {
  const stripe = stripeClient();
  if (!stripe) throw new OneTimeError("Payments are not set up yet.");
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: ONE_TIME_CENTS,
          product_data: {
            name: `CompetitionScope one-time report: ${args.companyName || "your company"}`,
            description: "Full competitor report and full AI SEO audit. No subscription.",
          },
        },
      },
    ],
    customer_email: args.email,
    success_url: `${args.origin}/report/${args.reportId}/full?purchased=1&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${args.origin}/pricing?report=${args.reportId}`,
    metadata: { kind: "one-time", reportId: args.reportId, userId: args.userId },
  });
  if (!session.url) throw new OneTimeError("Stripe did not return a checkout address.");
  return session.url;
}

// Unlocks the report after Stripe confirms the payment. It checks with Stripe
// directly, so it works whether or not the webhook arrives, and it is safe to
// run more than once.
export async function confirmOneTimeSession(sessionId: string, userId: string): Promise<boolean> {
  const stripe = stripeClient();
  if (!stripe) return false;
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId);
  } catch {
    return false;
  }
  const m = session.metadata ?? {};
  if (session.mode !== "payment" || session.payment_status !== "paid") return false;
  if (m.kind !== "one-time" || !m.reportId || m.userId !== userId) return false;

  return updateDb((db) => {
    const report = db.reports.find((r) => r.id === m.reportId);
    if (!report) return false;
    if (!report.unlocked) {
      report.unlocked = true;
      report.ownerUserId = report.ownerUserId ?? userId;
      db.purchases.push({
        reportId: report.id,
        userId,
        amountCents: session.amount_total ?? ONE_TIME_CENTS,
        createdAt: new Date().toISOString(),
        mode: "one-time",
      });
    }
    return true;
  });
}
