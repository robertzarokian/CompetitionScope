import { nodeTypes, parseHtml, socialLinksOnPage } from "./audit/page";
import { safeFetch } from "./audit/safeFetch";

// The free "sneak peek" of the AI audit. It makes NO calls to any paid API.
// The only network request is one fetch of the customer's own home page, and
// everything shown is computed from that page and from their form answers.
// The real audit (asking AI assistants, backlinks) stays behind a plan.

export type PeekStatus = "good" | "warn" | "bad";

export interface PeekCheck {
  id: string;
  title: string;
  status: PeekStatus;
  summary: string;
  weight: number;
  // The first few checks are shown free. The rest are hidden until a plan.
  free: boolean;
}

export interface PeekFull {
  available: boolean;
  reason: string | null;
  score: number | null;
  checks: PeekCheck[];
  questions: string[];
  competitors: string[];
  company: string;
  website: string;
  createdAt: string;
}

// What the browser receives: locked checks keep only their title, so their
// results cannot be read from the page source.
export interface PeekPublic {
  available: boolean;
  reason: string | null;
  score: number | null;
  shown: { title: string; status: PeekStatus; summary: string }[];
  lockedTitles: string[];
  questions: string[];
  competitors: string[];
  company: string;
}

interface PeekInput {
  companyName: string;
  website: string;
  category: string;
  competitorNames: string[];
}

export function peekQuestions(i: PeekInput): string[] {
  const category = i.category.trim().replace(/\s+/g, " ").toLowerCase();
  const out: string[] = [];
  out.push(category ? `Who are the best ${category} companies?` : "Who are the best companies in my industry?");
  if (i.competitorNames[0]) out.push(`What is a good alternative to ${i.competitorNames[0]}?`);
  else out.push(category ? `Which ${category} company should I choose?` : "Which company should I choose?");
  out.push(`Is ${i.companyName} any good?`);
  return out;
}

export async function computePeek(input: PeekInput): Promise<PeekFull> {
  const base = {
    questions: peekQuestions(input),
    competitors: input.competitorNames.slice(0, 5),
    company: input.companyName,
    website: input.website,
    createdAt: new Date().toISOString(),
  };

  let res;
  try {
    res = await safeFetch(input.website, { timeoutMs: 8000, maxBytes: 1_500_000, contentType: /html|xml|text/i });
  } catch {
    return { ...base, available: false, reason: "We could not open your website to check it.", score: null, checks: [] };
  }
  if (res.status >= 400 || !res.body) {
    return { ...base, available: false, reason: "Your website did not return a page we could read.", score: null, checks: [] };
  }

  const page = parseHtml(res.body, res.url);
  const types = new Set(page.jsonLdNodes.flatMap(nodeTypes));
  const hasSameAs = page.jsonLdNodes.some((n) => {
    const v = (n as Record<string, unknown>).sameAs;
    return Array.isArray(v) ? v.length > 0 : typeof v === "string" && v.length > 0;
  });
  const orgSchema = ["Organization", "LocalBusiness", "Corporation", "ProfessionalService", "Store"].some((t) => types.has(t));
  const social = socialLinksOnPage(page.html);
  const keywordHit = (text: string | null) => {
    if (!text) return false;
    const t = text.toLowerCase();
    const cat = input.category.toLowerCase();
    const words = cat.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
    return words.some((w) => t.includes(w));
  };

  const checks: PeekCheck[] = [
    {
      id: "sameas",
      title: "Social profiles tied to your website (sameAs)",
      status: hasSameAs ? "good" : "bad",
      summary: hasSameAs
        ? "Your site tells machines which social profiles belong to you."
        : "Your site does not tell machines which social profiles are yours, so AI has a harder time confirming who you are.",
      weight: 18,
      free: true,
    },
    {
      id: "faq",
      title: "FAQ answers AI can quote",
      status: page.hasFaqSchema ? "good" : page.hasFaqSection ? "warn" : "bad",
      summary: page.hasFaqSchema
        ? "Your FAQs are marked up so AI can lift your answers."
        : page.hasFaqSection
          ? "You have an FAQ section, but it is not marked up for machines."
          : "We did not find FAQs on your home page. They mirror how people ask AI for help.",
      weight: 16,
      free: true,
    },
    {
      id: "mobile",
      title: "Mobile friendly",
      status: page.viewport ? "good" : "bad",
      summary: page.viewport
        ? "Your page is set up to display well on phones."
        : "Your page is missing the mobile setting, so it may look broken on phones.",
      weight: 12,
      free: true,
    },
    {
      id: "schema",
      title: "Business details in code (schema)",
      status: orgSchema ? "good" : "bad",
      summary: orgSchema ? "Your business details are marked up." : "No business schema found on your home page.",
      weight: 14,
      free: false,
    },
    {
      id: "title",
      title: "Title and description say what you do",
      status: keywordHit(page.title) && page.metaDescription ? "good" : page.title && page.metaDescription ? "warn" : "bad",
      summary: "Your page title and description are what AI and search engines read first.",
      weight: 12,
      free: false,
    },
    {
      id: "h1",
      title: "A clear main heading",
      status: page.h1.length === 1 ? "good" : page.h1.length > 1 ? "warn" : "bad",
      summary: page.h1.length === 1 ? "You have one clear main heading." : "Your main heading is missing or unclear.",
      weight: 8,
      free: false,
    },
    {
      id: "social",
      title: "Links to your social profiles",
      status: social.length >= 2 ? "good" : social.length === 1 ? "warn" : "bad",
      summary: `${social.length} social profile link${social.length === 1 ? "" : "s"} found on your home page.`,
      weight: 8,
      free: false,
    },
    {
      id: "content",
      title: "Enough content to learn from",
      status: page.wordCount >= 400 ? "good" : page.wordCount >= 150 ? "warn" : "bad",
      summary: `About ${page.wordCount} words on your home page.`,
      weight: 8,
      free: false,
    },
    {
      id: "https",
      title: "Secure connection (HTTPS)",
      status: res.url.startsWith("https:") ? "good" : "bad",
      summary: res.url.startsWith("https:") ? "Your site uses a secure connection." : "Your site is not served over HTTPS.",
      weight: 4,
      free: false,
    },
  ];

  const total = checks.reduce((n, c) => n + c.weight, 0);
  const earned = checks.reduce((n, c) => n + (c.status === "good" ? c.weight : c.status === "warn" ? c.weight / 2 : 0), 0);
  return { ...base, available: true, reason: null, score: Math.round((earned / total) * 100), checks };
}

export function toPublic(p: PeekFull): PeekPublic {
  return {
    available: p.available,
    reason: p.reason,
    score: p.score,
    shown: p.checks.filter((c) => c.free).map((c) => ({ title: c.title, status: c.status, summary: c.summary })),
    lockedTitles: p.checks.filter((c) => !c.free).map((c) => c.title),
    questions: p.questions,
    // Only the closest competitor is named for free.
    competitors: p.competitors.slice(0, 1),
    company: p.company,
  };
}
