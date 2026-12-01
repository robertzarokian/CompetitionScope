"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/Button";
import { ONE_TIME_CENTS, formatPrice } from "@/lib/plans";

const INCLUDED = [
  "Your full competitor report",
  "Your full AI SEO audit (one run)",
  "PDF download",
  "Ad transparency links for every rival",
];

// The no-subscription option: one report, one company.
export function OneTimeCard({ reportId, loggedIn }: { reportId: string | null; loggedIn: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    if (!reportId) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/billing/one-time", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reportId }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.mode === "already") return void window.location.assign(`/report/${reportId}/full`);
      if (data.url) return void window.location.assign(data.url);
      throw new Error(data.error ?? "Something went wrong. Please try again.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  const authHref = `/auth?next=${encodeURIComponent(`/pricing?report=${reportId ?? ""}&from=one-time`)}`;

  return (
    <div className="paper-panel mt-6 flex flex-col gap-5 border border-navy-600 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brass-600">Not ready for a subscription?</p>
        <p className="mt-2 font-display text-2xl font-semibold text-navy-800">
          One-time report: {formatPrice(ONE_TIME_CENTS)}
          <span className="ml-2 font-sans text-sm font-normal text-navy-400">pay once, no subscription</span>
        </p>
        <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          {INCLUDED.map((t) => (
            <li key={t} className="flex items-start gap-2 text-[13.5px] text-navy-600">
              <Check size={15} className="mt-0.5 shrink-0 text-brass-500" />
              {t}
            </li>
          ))}
        </ul>
        {!reportId && (
          <p className="mt-3 text-xs text-navy-400">Get your free preview first, then unlock that report here.</p>
        )}
      </div>
      <div className="shrink-0">
        {!reportId ? (
          <Link
            href="/onboarding/1"
            className="inline-flex items-center justify-center rounded-sm border border-navy-600 bg-cream-50 px-6 py-3 text-[13px] font-medium uppercase tracking-[0.05em] text-navy-800 transition hover:border-brass-500"
          >
            Start with a free preview
          </Link>
        ) : !loggedIn ? (
          <Link
            href={authHref}
            className="inline-flex items-center justify-center rounded-sm border border-brass-300 bg-brass-400 px-6 py-3 text-[13px] font-medium uppercase tracking-[0.05em] text-navy-950 shadow-[0_4px_0_0_rgba(90,66,32,0.9)] transition hover:bg-brass-300"
          >
            Get it for {formatPrice(ONE_TIME_CENTS)}
          </Link>
        ) : (
          <Button onClick={() => void buy()} disabled={busy}>
            {busy && <Loader2 size={14} className="animate-spin" />}
            Get it for {formatPrice(ONE_TIME_CENTS)}
          </Button>
        )}
        {error && <p className="mt-2 max-w-[14rem] text-xs text-red-700">{error}</p>}
      </div>
    </div>
  );
}
