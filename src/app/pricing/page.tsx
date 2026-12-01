import type { Metadata } from "next";
import { Bot, Check, Lock, Minus } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { PageHero, SectionHeading } from "@/components/site/SectionHeading";
import { FaqList } from "@/components/site/FaqList";
import { CtaBand } from "@/components/site/CtaBand";
import { PlanGrid } from "@/components/pricing/PlanGrid";
import { OneTimeCard } from "@/components/pricing/OneTimeCard";
import { getUserIdFromSession } from "@/lib/auth";
import { getPlan } from "@/lib/account";
import { syncUserFromStripe } from "@/lib/billing";
import { PLANS, STARTING_PRICE_LABEL, isPlanId, type BillingInterval, type PlanId } from "@/lib/plans";
import { FAQS } from "@/lib/site";
import { ensureTables, pool } from "@/lib/tables";

export const metadata: Metadata = {
  title: "Pricing: Plans for Ongoing Competitor Tracking",
  description: `Start free, then track your competitors and AI visibility with plans from ${STARTING_PRICE_LABEL} a month. Yearly billing gets 2 months free. Cancel anytime.`,
  alternates: { canonical: "/pricing" },
};

type Cell = boolean | string;

const MATRIX: { label: string; values: [Cell, Cell, Cell, Cell] }[] = [
  { label: "Preview report", values: [true, true, true, true] },
  { label: "Full competitor reports", values: [false, true, true, true] },
  { label: "AI visibility audit", values: [false, true, true, true] },
  { label: "Companies tracked", values: [false, "1", "1", "Up to 10"] },
  { label: "AI questions tracked", values: [false, "3", "10", "50 total"] },
  { label: "Competitors tracked per company", values: [false, "3", "5", "5"] },
  { label: "Automatic checks", values: [false, "Monthly", "Weekly", "Weekly"] },
  { label: "Trend lines and history", values: [false, true, true, true] },
  { label: "Email alerts on changes", values: [false, true, true, true] },
  { label: "Progress checklist", values: [false, true, true, true] },
  { label: "Website and backlink monitoring", values: [false, false, true, true] },
  { label: "PDF reports", values: [false, false, true, true] },
  { label: "White-label PDF reports", values: [false, false, false, true] },
];

const PRICING_FAQ_IDS = ["cost", "free", "included", "cancel", "alerts-scope"];

function CellValue({ value }: { value: Cell }) {
  if (value === true) return <Check size={16} className="text-brass-500" aria-label="Included" />;
  if (value === false) return <Minus size={16} className="text-navy-300" aria-label="Not included" />;
  return <span className="text-navy-800">{value}</span>;
}

export default async function PricingPage({ searchParams }: PageProps<"/pricing">) {
  const sp = await searchParams;
  const userId = await getUserIdFromSession();
  if (userId) await syncUserFromStripe(userId);
  const currentPlan = (await getPlan(userId)).id;

  // Someone arriving from the free AI sneak peek is shown what they are about to unlock.
  const peekReportId = typeof sp.report === "string" && /^[0-9a-f-]{36}$/i.test(sp.report) ? sp.report : null;
  const fromPeek = sp.from === "ai-peek" && !!peekReportId;
  let peekCompany: string | null = null;
  if (fromPeek) {
    try {
      await ensureTables();
      const r = await pool().query("SELECT data->'answers'->>'companyName' AS c FROM reports WHERE id = $1", [peekReportId]);
      peekCompany = r.rows[0]?.c ?? null;
    } catch {
      /* the banner still works without the name */
    }
  }

  const wanted = typeof sp.plan === "string" && isPlanId(sp.plan) && sp.plan !== "free" ? (sp.plan as PlanId) : null;
  const interval: BillingInterval = sp.interval === "year" ? "year" : "month";

  return (
    <PageShell>
      <PageHero
        eyebrow="Pricing"
        title="Stay a step ahead of your competition."
        intro="Your competitors do not stand still. Start with a free preview, then pick a plan that keeps watching for you. Cancel anytime."
      />

      <section className="mx-auto w-full max-w-6xl px-6 pb-14 sm:px-10">
        {fromPeek && (
          <div className="instrument-panel card-glow relative mb-8 p-6 sm:p-7">
            <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-brass-300">
              <Bot size={13} />
              Your AI audit is waiting
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-cream-50">
              {peekCompany ? `${peekCompany}'s full AI audit is one step away` : "Your full AI audit is one step away"}
            </h2>
            <ul className="mt-4 grid gap-2 text-[14px] text-cream-200 sm:grid-cols-2">
              {[
                "What ChatGPT and Claude really say about you",
                "Who they recommend instead of you",
                "The websites AI trusts in your industry",
                "Your backlinks versus your rivals",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <Lock size={13} className="mt-1 shrink-0 text-brass-300" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-cream-300">
              Every paid plan includes it. Pick one below and you can run the audit right away.
            </p>
          </div>
        )}
        <PlanGrid
          currentPlan={currentPlan}
          loggedIn={!!userId}
          autoPlan={wanted ? { plan: wanted, interval } : null}
          initialCode={typeof sp.code === "string" ? sp.code.slice(0, 40) : undefined}
        />
        {currentPlan === "free" && <OneTimeCard reportId={peekReportId} loggedIn={!!userId} />}
      </section>

      <section className="border-t border-navy-300/60 py-14">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <SectionHeading label="Compare plans" title="Everything side by side" />
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-navy-600">
                  <th className="py-3 pr-4" />
                  {(["free", "starter", "growth", "agency"] as PlanId[]).map((id) => (
                    <th key={id} className="px-3 py-3 font-display text-base font-semibold text-navy-800">
                      {PLANS[id].name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATRIX.map((row) => (
                  <tr key={row.label} className="border-b border-navy-300/60">
                    <th scope="row" className="py-3 pr-4 text-[13.5px] font-normal text-navy-600">
                      {row.label}
                    </th>
                    {row.values.map((v, i) => (
                      <td key={i} className="px-3 py-3">
                        <CellValue value={v} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-navy-300/60 py-14">
        <div className="mx-auto w-full max-w-3xl px-6 sm:px-10">
          <SectionHeading label="Questions" title="Pricing questions" className="mb-8" />
          <FaqList items={FAQS.filter((f) => PRICING_FAQ_IDS.includes(f.id))} />
        </div>
      </section>

      <CtaBand />
    </PageShell>
  );
}
