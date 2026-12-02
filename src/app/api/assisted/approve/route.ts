import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isOwner, ASSISTED_LIMITS, dayCount } from "@/lib/auth";

// User-approved logging of a match. Honest wording: this records the
// application in the tracker AFTER the user taps "I applied". It does NOT
// submit anything on an external job board — the user still applies there.
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const { job, cvUsed } = await req.json().catch(() => ({}));
  if (!job?.title || !job?.company) {
    return NextResponse.json({ error: "Pick a job first." }, { status: 400 });
  }
  const limit = isOwner(user) ? Infinity : ASSISTED_LIMITS[user.plan];
  const used = await dayCount("assistedLog", user.id);
  if (used >= limit) {
    return NextResponse.json(
      { error: `Daily Assisted Apply limit reached (${used}/${limit}). Free gets 2/day, Pro/Team 10/day.` },
      { status: 429 }
    );
  }
  await prisma.assistedLog.create({ data: { userId: user.id } });
  const app = await prisma.application.create({
    data: {
      userId: user.id,
      company: String(job.company),
      role: String(job.title),
      board: String(job.source || "Adzuna"),
      location: String(job.location || ""),
      status: "APPLIED",
      cvUsed: String(cvUsed || ""),
      jobUrl: String(job.url || ""),
      notes: "Logged via Assisted Apply after user approval. Submitted on the job board by the user.",
    },
  });
  return NextResponse.json({ application: app });
}
