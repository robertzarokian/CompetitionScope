import { ExternalLink, Megaphone } from "lucide-react";
import { Panel } from "@/components/decor/Panel";
import { adLibraryLinks } from "@/lib/audit/ads";
import { cleanDomain } from "@/lib/audit/match";

const TIPS = [
  { t: "How many ads are live", d: "A big, steady number means they are putting real money behind it." },
  { t: "How long each ad has run", d: "An ad that has run for months is almost always paying for itself." },
  { t: "Which platforms they use", d: "It shows where they think your shared customers spend time." },
  { t: "What the ads say", d: "Copy the offers and angles that keep getting renewed." },
];

// Public ad transparency libraries for every competitor. Platforms publish
// ads, dates, and platforms, but not what is spent on commercial ads, so this
// panel says so plainly and sends the reader to the source.
export function AdTransparencyPanel({
  company,
  rivals,
}: {
  company: { name: string; website: string };
  rivals: { name: string; website: string }[];
}) {
  const rows = [
    ...rivals.map((r) => ({ ...r, you: false })),
    { ...company, you: true },
  ];
  return (
    <Panel eyebrow="Ad transparency" meta="Public ad libraries">
      <div className="p-5">
        <p className="flex items-center gap-2 font-display text-base font-semibold text-navy-800">
          <Megaphone size={16} className="text-brass-500" />
          See exactly what your rivals are advertising
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-navy-500">
          Ad platforms publish every ad that is running, with its start date and where it appears. They do not publish the
          dollar amount spent on business ads (only political ads show spend), so no tool can give you an exact figure.
          Use these libraries to read how big and how long-running each rival&rsquo;s advertising is.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {TIPS.map((x) => (
            <li key={x.t} className="border border-navy-300/60 bg-cream-50 px-3 py-2">
              <p className="text-[13px] font-semibold text-navy-800">{x.t}</p>
              <p className="text-[12.5px] leading-snug text-navy-500">{x.d}</p>
            </li>
          ))}
        </ul>
      </div>
      <ul className="divide-y divide-navy-300/60 border-t border-navy-300/60">
        {rows.map((r) => {
          const links = adLibraryLinks(r.name, cleanDomain(r.website));
          return (
            <li key={`${r.name}-${r.you}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span className="font-display text-sm font-semibold text-navy-800">
                {r.name}
                {r.you && <span className="ml-2 font-mono text-[10px] uppercase tracking-wide text-brass-600">You</span>}
              </span>
              <span className="flex flex-wrap gap-4 font-mono text-[11px] uppercase tracking-[0.1em]">
                {[
                  ["Meta", links.meta],
                  ["Google and YouTube", links.google],
                  ["LinkedIn", links.linkedin],
                ].map(([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-brass-600 underline-offset-4 hover:underline"
                  >
                    {label}
                    <ExternalLink size={11} />
                  </a>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
