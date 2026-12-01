import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { createOneTimeCheckoutUrl, OneTimeError } from "@/lib/oneTime";

const bodySchema = z.object({ reportId: z.string().trim().regex(/^[0-9a-f-]{36}$/i) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Create an account or log in first." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a report first." }, { status: 400 });

  const db = await readDb();
  const report = db.reports.find((r) => r.id === parsed.data.reportId);
  if (!report) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  if (report.ownerUserId && report.ownerUserId !== user.id) {
    return NextResponse.json({ error: "That report belongs to another account." }, { status: 403 });
  }
  if (report.unlocked) return NextResponse.json({ mode: "already" as const });

  try {
    const url = await createOneTimeCheckoutUrl({
      userId: user.id,
      email: user.email,
      reportId: report.id,
      companyName: report.answers.companyName,
      origin: new URL(request.url).origin,
    });
    return NextResponse.json({ mode: "stripe" as const, url });
  } catch (err) {
    console.error("[billing] one-time checkout failed:", err);
    const message = err instanceof OneTimeError ? err.message : "We could not start the checkout. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
