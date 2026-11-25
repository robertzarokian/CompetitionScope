import Link from "next/link";
import { ArrowRight, Check, ClipboardList, FileText, Search, Bot, Telescope } from "lucide-react";
import { ButtonLink } from "@/components/ButtonLink";
import { HeroScope } from "@/components/landing/HeroScope";
import { ShotFrame } from "@/components/landing/ShotFrame";
import { AiChatMock } from "@/components/landing/AiChatMock";
import { PromoPopup } from "@/components/landing/PromoPopup";
import { PageShell } from "@/components/site/PageShell";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { Reveal } from "@/components/site/Reveal";
import { PAID_PLANS, PLANS, STARTING_PRICE_LABEL, formatPrice } from "@/lib/plans";
import { LINKEDIN_URL, SITE_URL } from "@/lib/site";

const STEPS = [
  { Icon: ClipboardList, title: "Answer 10 quick questions" },
  { Icon: Search, title: "We research your rivals and your AI visibility" },
  { Icon: FileText, title: "Get your free report and AI sneak peek" },
];

const AI_POINTS = [
  "People now ask ChatGPT and Claude who to hire.",
  "AI names only a few companies per answer.",
  "If you are not named, you are invisible.",
];

const PLAN_BLURBS: Record<string, string> = {
  starter: "One company, monthly re-checks, full AI audit.",
  growth: "Weekly re-checks, website tracking, PDF reports.",
  agency: "Up to 10 clients, your own branding.",
};

export default function Home() {
  return (
    <PageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/#organization`,
              name: "CompetitionScope",
              url: SITE_URL,
              sameAs: [LINKEDIN_URL],
            },
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              name: "CompetitionScope",
              url: SITE_URL,
              publisher: { "@id": `${SITE_URL}/#organization` },
            },
          ],
        }}
      />

      <PromoPopup />

      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 pb-12 pt-4 sm:px-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
        <div>
          <span className="inline-flex items-center gap-2 border border-brass-500/40 bg-navy-800 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-brass-300">
            <span className="h-1.5 w-1.5 scope-pulse rounded-full bg-brass-400" />
            Competitor research and AI SEO
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-navy-800 sm:text-5xl lg:text-[3.1rem]">
            Find out who you are <span className="brass-underline">really</span> up against.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-navy-500 sm:text-[17px]">
            We find your competitors and check whether AI recommends you. Free report in about a minute.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ButtonLink href="/onboarding/1" size="lg">
              Get my free report
              <ArrowRight size={16} />
            </ButtonLink>
            <ButtonLink href="/onboarding/1?goal=ai" variant="secondary" size="lg">
              <Bot size={16} />
              Free AI sneak peek
            </ButtonLink>
          </div>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.1em] text-navy-500">
            No credit card. 10 quick questions.
          </p>
        </div>
        <HeroScope />
      </section>

      {/* Two services, AI SEO emphasized */}
      <section id="services" className="relative border-t border-navy-300/60 py-14">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <Reveal>
            <SectionHeading label="What we do" title="Two ways we help you win" />
          </Reveal>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="paper-panel flex h-full flex-col border border-navy-600 p-5 sm:p-6">
                <span className="inline-flex w-fit items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-brass-600">
                  <Telescope size={13} />
                  Competitor analysis
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-navy-800">Know your rivals</h3>
                <p className="mt-1.5 text-[14.5px] text-navy-500">Who they are, how they win, and your plan to beat them.</p>
                <div className="mt-5">
                  <ShotFrame src="/images/report-competitor.webp" alt="Competitor profile from a sample report" label="Sample report" />
                </div>
                <div className="mt-auto pt-6">
                  <ButtonLink href="/onboarding/1" variant="secondary">
                    Analyze my competitors
                    <ArrowRight size={15} />
                  </ButtonLink>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="instrument-panel card-glow relative flex h-full flex-col p-5 sm:p-6">
                <div className="blueprint-grid absolute inset-0 opacity-40" aria-hidden="true" />
                <div className="relative flex h-full flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-brass-300">
                      <Bot size={13} />
                      AI SEO audit
                    </span>
                    <span className="bg-brass-400 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-navy-950">
                      Free sneak peek
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-semibold text-cream-50">Get found by AI</h3>
                  <p className="mt-1.5 text-[14.5px] text-cream-200">See if ChatGPT and Claude recommend you.</p>
                  <div className="mt-5">
                    <ShotFrame src="/images/report-ai-audit.webp" alt="AI visibility audit from a sample report" label="AI audit" />
                  </div>
                  <div className="mt-auto pt-6">
                    <ButtonLink href="/onboarding/1?goal=ai">
                      Get my free AI sneak peek
                      <ArrowRight size={15} />
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why AI SEO matters */}
      <section id="ai" className="relative border-t border-navy-300/60 py-14">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 sm:px-10 lg:grid-cols-2 lg:gap-14">
          <Reveal>
            <AiChatMock />
          </Reveal>
          <Reveal delay={0.08}>
            <p className="rule-brass mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-brass-500">Why AI SEO matters</p>
            <h2 className="font-display text-3xl font-semibold leading-tight text-navy-800 sm:text-4xl">
              Customers are asking AI who to hire.
            </h2>
            <ul className="mt-6 space-y-3">
              {AI_POINTS.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[16px] text-navy-700">
                  <Check size={18} className="mt-1 shrink-0 text-brass-500" />
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <ButtonLink href="/onboarding/1?goal=ai" size="lg">
                Check if AI recommends me
                <ArrowRight size={16} />
              </ButtonLink>
              <Link
                href="/ai-seo"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-brass-600 underline-offset-4 hover:underline"
              >
                Learn about AI SEO
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* What you get */}
      <section id="inside" className="relative border-t border-navy-300/60 py-14">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading label="Inside your report" title="This is what you get" />
              <Link
                href="/sample-report"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-brass-600 underline-offset-4 hover:underline"
              >
                See the full sample report
                <ArrowRight size={13} />
              </Link>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              { src: "/images/report-competitor.webp", caption: "Ranked competitors", alt: "Ranked competitors in a sample report" },
              { src: "/images/report-roadmap.webp", caption: "A step-by-step plan", alt: "Roadmap in a sample report" },
              { src: "/images/report-website.webp", caption: "Website and AI checks", alt: "Website checks in a sample report" },
            ].map((s, i) => (
              <Reveal key={s.caption} delay={i * 0.07}>
                <div>
                  <ShotFrame src={s.src} alt={s.alt} ratio="aspect-[4/3]" />
                  <p className="mt-3 font-display text-base font-semibold text-navy-800">{s.caption}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative border-t border-navy-300/60 py-14">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <Reveal>
            <SectionHeading label="How it works" title="Three steps, about a minute" />
          </Reveal>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.07}>
                <li className="paper-panel relative flex h-full items-center gap-4 border border-navy-600 p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-navy-800 text-brass-300">
                    <step.Icon size={22} strokeWidth={1.75} />
                  </span>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brass-500">Step {i + 1}</span>
                    <p className="font-display text-[15.5px] font-semibold leading-snug text-navy-800">{step.title}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative border-t border-navy-300/60 py-14">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <Reveal>
            <SectionHeading label="Pricing" title="Start free. Upgrade when you want it all." body={`Plans from ${STARTING_PRICE_LABEL} a month. Cancel anytime.`} />
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {PAID_PLANS.map((id, i) => (
              <Reveal key={id} delay={i * 0.07}>
                <Link
                  href="/pricing"
                  className="paper-panel group block h-full border border-navy-600 p-6 transition-shadow hover:shadow-[0_6px_0_0_rgba(171,127,60,0.35)]"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-navy-400">{PLANS[id].name}</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-navy-800">
                    {formatPrice(PLANS[id].monthlyCents)}
                    <span className="ml-1 font-sans text-sm font-normal text-navy-400">/month</span>
                  </p>
                  <p className="mt-2 text-[14px] text-navy-500">{PLAN_BLURBS[id]}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-brass-600 group-hover:underline">
                    See plan
                    <ArrowRight size={13} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="See who you are up against."
        body="Free competitor report and a free AI sneak peek. No credit card."
        ctaLabel="Get my free report"
        linkHref="/onboarding/1?goal=ai"
        linkLabel="Or start with the free AI sneak peek"
      />
    </PageShell>
  );
}
