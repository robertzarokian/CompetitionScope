import { NextResponse } from "next/server";
import { computePeek, toPublic, type PeekFull } from "@/lib/aiPeek";
import { clientIp, consume } from "@/lib/rateLimit";
import { ensureTables, pool } from "@/lib/tables";

const UUID = /^[0-9a-f-]{36}$/i;

// Free sneak peek of the AI audit for a report. Costs nothing to run: one fetch
// of the customer's own home page, saved so it is only ever done once per report.
export async function GET(request: Request, ctx: RouteContext<"/api/report/[id]/peek">) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
  if (!(await consume("peek-ip", clientIp(request), 40, 86400))) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }

  await ensureTables();
  const cached = (await pool().query("SELECT data FROM ai_peeks WHERE report_id = $1", [id])).rows[0];
  if (cached) return NextResponse.json({ ok: true, peek: toPublic(cached.data as PeekFull) });

  const report = (await pool().query("SELECT data FROM reports WHERE id = $1", [id])).rows[0];
  if (!report) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
  const d = report.data as {
    answers?: { companyName?: string; website?: string; category?: string };
    competitors?: { name: string }[];
  };
  const answers = d.answers ?? {};
  if (!answers.website || !answers.companyName) {
    return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
  }

  const peek = await computePeek({
    companyName: answers.companyName,
    website: answers.website,
    category: answers.category ?? "",
    competitorNames: (d.competitors ?? []).map((c) => c.name),
  });
  await pool().query(
    "INSERT INTO ai_peeks (report_id, data) VALUES ($1, $2::jsonb) ON CONFLICT (report_id) DO NOTHING",
    [id, JSON.stringify(peek)]
  );
  return NextResponse.json({ ok: true, peek: toPublic(peek) });
}
