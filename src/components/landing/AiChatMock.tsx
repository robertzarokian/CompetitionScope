import { Bot, Search, User } from "lucide-react";

// A made-up AI chat that shows why AI SEO matters: the assistant names a few
// companies, and yours is not one of them.
export function AiChatMock() {
  const names = [
    { n: 1, name: "Lone Star Plumbing", why: "Highly rated, 600+ reviews" },
    { n: 2, name: "Capital City Rooter", why: "Same-day service, listed on every directory" },
    { n: 3, name: "Blue Heron Plumbing", why: "Featured in local news" },
  ];
  return (
    <div className="instrument-panel card-glow relative overflow-hidden p-5 sm:p-6" role="img" aria-label="Example of an AI assistant recommending three plumbing companies and not naming yours">
      <div className="blueprint-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative space-y-4">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-cream-300">
          <span className="inline-flex items-center gap-2 text-brass-300">
            <Bot size={13} />
            AI assistant
          </span>
          <span>Example</span>
        </div>

        <div className="ml-auto flex max-w-[85%] items-start gap-2.5">
          <p className="rounded-sm bg-cream-50 px-3.5 py-2.5 text-[14px] font-medium text-navy-800">Who is the best plumber in Austin?</p>
          <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-600 text-cream-100">
            <User size={14} />
          </span>
        </div>

        <div className="flex items-start gap-2.5">
          <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brass-400 text-navy-950">
            <Bot size={14} />
          </span>
          <div className="flex-1 space-y-2 rounded-sm border border-cream-300/20 bg-navy-900/60 px-4 py-3.5">
            <p className="text-[13px] text-cream-200">Here are three well-regarded options:</p>
            {names.map((x) => (
              <p key={x.n} className="text-[14px] text-cream-50">
                <span className="mr-2 font-mono text-brass-300">{x.n}.</span>
                <span className="font-semibold">{x.name}</span>
                <span className="block pl-5 text-[12px] text-cream-300">{x.why}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5 border border-dashed border-red-400/60 bg-red-500/10 px-4 py-3">
          <Search size={16} className="shrink-0 text-red-300" />
          <p className="text-[13.5px] text-cream-100">
            <span className="font-semibold">Your business?</span> Not mentioned. The customer never even heard your name.
          </p>
        </div>
      </div>
    </div>
  );
}
