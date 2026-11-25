"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, Bot, CheckCircle2, Loader2, Lock, XCircle } from "lucide-react";
import { CornerFrame } from "@/components/decor/CornerFrame";
import type { PeekPublic } from "@/lib/aiPeek";
import type { AuditInput } from "@/lib/audit/schema";

const DRAFT_KEY = "cs_audit_draft";

const ICON = {
  good: <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-400" aria-label="Good" />,
  warn: <AlertTriangle size={17} className="mt-0.5 shrink-0 text-brass-300" aria-label="Needs attention" />,
  bad: <XCircle size={17} className="mt-0.5 shrink-0 text-red-400" aria-label="Problem" />,
} as const;

function Gauge({ score }: { score: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#2b3649" strokeWidth="9" />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#cc9f52"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - score / 100) }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-semibold text-cream-50">{score}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-cream-300">of 100</span>
      </div>
    </div>
  );
}

export function AiPeekPanel({ reportId, draft }: { reportId: string; draft: Omit<AuditInput, "questions"> }) {
  const [peek, setPeek] = useState<PeekPublic | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/report/${reportId}/peek`)
      .then((r) => r.json())
      .then((d: { ok: boolean; peek?: PeekPublic }) => {
        if (!alive) return;
        if (d.ok && d.peek) setPeek(d.peek);
        else setFailed(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [reportId]);

  // Keep what they entered, so the full audit is ready to run after they subscribe.
  function saveDraft() {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, questions: peek?.questions ?? [] }));
    } catch {
      /* storage may be unavailable */
    }
  }

  const lockedList = [
    "ChatGPT and Claude's real answers to your questions",
    "Which competitors AI recommends instead of you",
    "The websites AI trusts in your industry",
    "Your backlinks compared with your rivals",
    ...(peek && peek.lockedTitles.length ? [`${peek.lockedTitles.length} more website checks`] : []),
  ];

  return (
    <section className="mt-8 instrument-panel card-glow relative overflow-hidden p-6 sm:p-8">
      <div className="blueprint-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <CornerFrame size={14} />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 border border-brass-500/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-brass-300">
            <Bot size={13} />
            Free sneak peek: AI audit
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-cream-300">Based on your website</span>
        </div>

        <h2 className="mt-4 font-display text-2xl font-semibold text-cream-50 sm:text-3xl">
          Does AI recommend {peek?.company ?? "your business"}?
        </h2>
        <p className="mt-2 max-w-xl text-sm text-cream-200">
          People now ask ChatGPT and Claude who to hire. Here is a free first look at how ready your website is.
        </p>

        {!peek && !failed && (
          <p className="mt-8 flex items-center gap-2 text-sm text-cream-200">
            <Loader2 size={16} className="animate-spin text-brass-300" /> Reading your website
          </p>
        )}
        {failed && <p className="mt-6 text-sm text-cream-200">We could not load your sneak peek just now. Refresh to try again.</p>}

        {peek && (
          <>
            <div className="mt-6 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
              {peek.score !== null ? (
                <div className="flex flex-col items-center gap-2">
                  <Gauge score={peek.score} />
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-300">AI readiness</span>
                </div>
              ) : (
                <p className="max-w-[10rem] text-sm text-cream-200">{peek.reason}</p>
              )}
              <ul className="space-y-3">
                {peek.shown.map((c) => (
                  <li key={c.title} className="flex gap-2.5">
                    {ICON[c.status]}
                    <div>
                      <p className="text-[14px] font-semibold text-cream-50">{c.title}</p>
                      <p className="text-[12.5px] leading-snug text-cream-300">{c.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cream-300">What we would ask AI for you</p>
              <ul className="mt-3 space-y-2.5">
                {peek.questions.map((q) => (
                  <li key={q} className="border border-cream-300/20 bg-navy-900/50 px-4 py-3">
                    <p className="text-[14px] font-semibold text-cream-50">&ldquo;{q}&rdquo;</p>
                    <p className="mt-1.5 flex items-center gap-2 text-[12.5px] text-cream-300">
                      <Lock size={13} className="shrink-0 text-brass-300" />
                      <span>AI&rsquo;s answer:</span>
                      <span aria-hidden="true" className="select-none tracking-widest text-cream-100/40 blur-[3px]">
                        ████████ ████ ██████████
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 border border-dashed border-brass-400/50 bg-navy-900/40 p-5">
              <p className="flex items-center gap-2 font-display text-lg font-semibold text-cream-50">
                <Lock size={16} className="text-brass-300" />
                Locked in the full audit
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {lockedList.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px] text-cream-200">
                    <Lock size={12} className="mt-1 shrink-0 text-brass-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href={`/pricing?report=${reportId}&from=ai-peek`}
                onClick={saveDraft}
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-brass-300 bg-brass-400 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.05em] text-navy-950 shadow-[0_4px_0_0_rgba(90,66,32,0.9)] transition hover:bg-brass-300"
              >
                <Lock size={15} />
                Reveal my full AI audit
              </Link>
              <span className="text-xs text-cream-300">Included with every paid plan</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
