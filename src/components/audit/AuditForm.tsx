"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/Button";
import { Panel } from "@/components/decor/Panel";
import { COUNTRIES } from "@/lib/audit/countries";
import { auditInputSchema, SCOPES, type AuditInput, type Scope } from "@/lib/audit/schema";

const SCOPE_LABELS: Record<Scope, { label: string; hint: string }> = {
  local: { label: "Local", hint: "A city or area" },
  national: { label: "National", hint: "One country" },
  worldwide: { label: "Worldwide", hint: "Anywhere" },
};

const inputClass =
  "w-full border border-navy-600 bg-cream-50 px-3.5 py-2.5 text-sm text-navy-800 placeholder:text-navy-300 focus:border-brass-500 focus:outline-none focus:ring-2 focus:ring-brass-500/30";

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-navy-800">{label}</label>
      {hint && <p className="mt-0.5 text-xs text-navy-400">{hint}</p>}
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function AuditForm({
  providerCount,
  runsPerQuestion,
  disabled,
  onSubmit,
  maxQuestions = 3,
  maxCompetitors = 5,
  submitLabel = "Run my audit",
  eyebrow = "Audit details",
  note,
  initial,
  children,
}: {
  providerCount: number;
  runsPerQuestion: number;
  disabled: boolean;
  onSubmit: (input: AuditInput) => void;
  maxQuestions?: number;
  maxCompetitors?: number;
  submitLabel?: string;
  eyebrow?: string;
  // Replaces the default "we will ask..." estimate under the form.
  note?: string;
  // Values to start with, for example a draft saved before the visitor chose a plan.
  initial?: Partial<AuditInput>;
  // Extra fields shown above the submit row (for example a report picker).
  children?: ReactNode;
}) {
  const [companyName, setCompanyName] = useState(initial?.companyName ?? "");
  const [website, setWebsite] = useState(initial?.website ?? "");
  const [services, setServices] = useState(initial?.services ?? "");
  const [competitors, setCompetitors] = useState<string[]>(
    Array.from({ length: maxCompetitors }, (_, i) => initial?.competitors?.[i] ?? "")
  );
  const [scope, setScope] = useState<Scope>(initial?.scope ?? "local");
  const [countryCode, setCountryCode] = useState(initial?.countryCode || "US");
  const [city, setCity] = useState(initial?.city ?? "");
  const [region, setRegion] = useState(initial?.region ?? "");
  // A handful of questions get their own boxes; larger limits use one line per question.
  const lineMode = maxQuestions > 5;
  const [questions, setQuestions] = useState<string[]>(
    Array.from({ length: lineMode ? 1 : maxQuestions }, (_, i) => (lineMode ? "" : initial?.questions?.[i] ?? ""))
  );
  const [questionLines, setQuestionLines] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const questionList = lineMode ? questionLines.split("\n") : questions;
  const filledQuestions = questionList.filter((q) => q.trim()).length;
  const checks = providerCount * Math.max(filledQuestions, 1) * runsPerQuestion;
  const minutes = Math.max(1, Math.ceil((checks / 3) * 0.5));

  type StepKey = "companyName" | "website" | "services" | "competitors" | "scope" | "location" | "questions";
  const steps: StepKey[] = [
    "companyName",
    "website",
    "services",
    "competitors",
    "scope",
    ...(scope === "worldwide" ? [] : (["location"] as StepKey[])),
    "questions",
  ];
  const [stepIndex, setStepIndex] = useState(0);
  const index = Math.min(stepIndex, steps.length - 1);
  const stepKey = steps[index];
  const isLast = index === steps.length - 1;

  function candidate() {
    return {
      companyName,
      website,
      services,
      competitors: competitors.map((c) => c.trim()).filter(Boolean),
      scope,
      city: scope === "local" ? city : "",
      region: scope === "local" ? region : "",
      countryCode: scope === "worldwide" ? "" : countryCode,
      questions: questionList.map((q) => q.trim()).filter(Boolean),
    };
  }

  // Checks only the question on screen, so people are told what is missing right away.
  function checkStep(key: StepKey): string | null {
    const c = candidate();
    if (key === "companyName" && !c.companyName.trim()) return "Enter your company name.";
    if (key === "website" && c.website.trim().length < 3) return "Enter your website.";
    if (key === "services" && c.services.trim().length < 2) return "List your main services.";
    if (key === "location") {
      if (!countryCode) return "Choose a country.";
      if (scope === "local" && !city.trim()) return "Enter the city you serve.";
    }
    if (key === "questions") {
      if (c.questions.length === 0) return "Add at least one question.";
      if (c.questions.length > maxQuestions) return `Your plan allows up to ${maxQuestions} questions.`;
      if (c.questions.some((q) => q.length < 5)) return "Questions need at least 5 characters.";
    }
    return null;
  }

  function goNext() {
    const problem = checkStep(stepKey);
    if (problem) {
      setErrors({ [stepKey]: problem });
      return;
    }
    setErrors({});
    setStepIndex(index + 1);
  }

  function goBack() {
    setErrors({});
    setStepIndex(Math.max(0, index - 1));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!isLast) return goNext();
    const problem = checkStep(stepKey);
    if (problem) {
      setErrors({ [stepKey]: problem });
      return;
    }
    const parsed = auditInputSchema.safeParse(candidate());
    if (!parsed.success) {
      // Send the person back to the first question that needs fixing.
      const issue = parsed.error.issues[0];
      const field = String(issue?.path[0] ?? "");
      const target: StepKey = field === "countryCode" || field === "city" ? "location" : (field as StepKey);
      const at = steps.indexOf(target);
      if (at >= 0) setStepIndex(at);
      setErrors({ [target]: issue?.message ?? "Please check this answer." });
      return;
    }
    setErrors({});
    onSubmit(parsed.data);
  }

  const title: Record<StepKey, { q: string; hint?: string }> = {
    companyName: { q: "What is your company called?" },
    website: { q: "What is your website address?" },
    services: { q: "What are your main services?", hint: "Separate with commas." },
    competitors: {
      q: "Who are your competitors?",
      hint: `Up to ${maxCompetitors} company names. Optional, but it lets us show how you compare.`,
    },
    scope: { q: "Where do you serve customers?" },
    location: { q: scope === "local" ? "Which area do you serve?" : "Which country do you serve?" },
    questions: {
      q: "What would a customer ask AI to find you?",
      hint: `Write them the way a customer would ask. Up to ${maxQuestions}${lineMode ? ", one per line" : ""}.`,
    },
  };

  const err = errors[stepKey];

  return (
    <Panel eyebrow={eyebrow} meta={`Question ${index + 1} of ${steps.length}`}>
      <form onSubmit={submit} className="p-6">
        <div className="mb-6 flex gap-1.5" aria-hidden="true">
          {steps.map((k, i) => (
            <span key={k} className={`h-1 flex-1 ${i <= index ? "bg-brass-400" : "bg-navy-100"}`} />
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stepKey}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.18 }}
            className="min-h-[13rem]"
          >
            <h2 className="font-display text-2xl font-semibold text-navy-800">{title[stepKey].q}</h2>
            {title[stepKey].hint && <p className="mt-2 text-sm text-navy-500">{title[stepKey].hint}</p>}

            <div className="mt-5">
              {stepKey === "companyName" && (
                <input autoFocus className={inputClass} value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g. Buttonwood Property Management" maxLength={120} aria-label="Company name" />
              )}
              {stepKey === "website" && (
                <input autoFocus className={inputClass} value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yourcompany.com" maxLength={300} aria-label="Website" />
              )}
              {stepKey === "services" && (
                <input autoFocus className={inputClass} value={services} onChange={(e) => setServices(e.target.value)} placeholder="e.g. property management, rental management, condo management" maxLength={400} aria-label="Main services" />
              )}
              {stepKey === "competitors" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {competitors.map((c, i) => (
                    <input
                      key={i}
                      autoFocus={i === 0}
                      className={inputClass}
                      value={c}
                      onChange={(e) => setCompetitors((prev) => prev.map((p, j) => (j === i ? e.target.value : p)))}
                      placeholder={`Competitor ${i + 1}`}
                      maxLength={100}
                      aria-label={`Competitor ${i + 1}`}
                    />
                  ))}
                </div>
              )}
              {stepKey === "scope" && (
                <div role="radiogroup" aria-label="Service area" className="grid gap-2 sm:grid-cols-3">
                  {SCOPES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={scope === s}
                      onClick={() => setScope(s)}
                      className={`border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/60 ${
                        scope === s ? "border-navy-800 bg-navy-800 text-cream-50" : "border-navy-600 bg-cream-50 text-navy-700 hover:border-brass-500"
                      }`}
                    >
                      <span className="block font-display text-sm font-semibold">{SCOPE_LABELS[s].label}</span>
                      <span className={`block text-xs ${scope === s ? "text-cream-300" : "text-navy-400"}`}>{SCOPE_LABELS[s].hint}</span>
                    </button>
                  ))}
                </div>
              )}
              {stepKey === "location" && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Country">
                    <select className={inputClass} value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {scope === "local" && (
                    <>
                      <Field label="City">
                        <input autoFocus className={inputClass} value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Toronto" maxLength={80} />
                      </Field>
                      <Field label="State or province" hint="Optional">
                        <input className={inputClass} value={region} onChange={(e) => setRegion(e.target.value)} placeholder="e.g. Ontario" maxLength={80} />
                      </Field>
                    </>
                  )}
                </div>
              )}
              {stepKey === "questions" && (
                <>
                  {lineMode ? (
                    <textarea
                      autoFocus
                      className={`${inputClass} min-h-[140px]`}
                      value={questionLines}
                      onChange={(e) => setQuestionLines(e.target.value)}
                      placeholder={"Top property management companies in Toronto\nBest condo managers in Toronto"}
                      aria-label="Questions, one per line"
                    />
                  ) : (
                    <div className="space-y-2">
                      {questions.map((q, i) => (
                        <input
                          key={i}
                          autoFocus={i === 0}
                          className={inputClass}
                          value={q}
                          onChange={(e) => setQuestions((prev) => prev.map((p, j) => (j === i ? e.target.value : p)))}
                          placeholder={i === 0 ? "e.g. Top property management companies in Toronto" : "Optional"}
                          maxLength={200}
                          aria-label={`Question ${i + 1}`}
                        />
                      ))}
                    </div>
                  )}
                  {children && <div className="mt-5">{children}</div>}
                </>
              )}
              {err && <p className="mt-2 text-sm text-red-700" role="alert">{err}</p>}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-navy-600 pt-5">
          <button
            type="button"
            onClick={goBack}
            disabled={index === 0}
            aria-label="Back to the previous question"
            className="inline-flex h-11 w-11 items-center justify-center border border-navy-600 bg-cream-50 text-navy-700 transition hover:border-brass-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/60 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowLeft size={18} />
          </button>
          {isLast && (
            <p className="order-last w-full text-xs leading-relaxed text-navy-400 sm:order-none sm:w-auto sm:max-w-sm">
              {note ??
                `We will ask ${providerCount} AI platform${providerCount === 1 ? "" : "s"} your question${filledQuestions > 1 ? "s" : ""} ${runsPerQuestion} times each (${checks} checks), plus check your website. It takes about ${minutes} minute${minutes === 1 ? "" : "s"}. Keep this tab open.`}
            </p>
          )}
          <Button type="submit" size="lg" disabled={isLast && disabled} aria-label={isLast ? submitLabel : "Next question"}>
            {isLast ? submitLabel : "Next"}
            <ArrowRight size={16} />
          </Button>
        </div>
      </form>
    </Panel>
  );
}
