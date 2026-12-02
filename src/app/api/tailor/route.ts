import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isOwner, TAILOR_LIMITS, dayCount } from "@/lib/auth";
import { tailorCv } from "@/lib/tailoring";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const { cvText, jobDescription } = await req.json().catch(() => ({}));
  if (!cvText || !jobDescription) {
    return NextResponse.json({ error: "Paste your CV and the job description." }, { status: 400 });
  }
  const limit = isOwner(user) ? Infinity : TAILOR_LIMITS[user.plan];
  const used = await dayCount("tailoringLog", user.id);
  if (used >= limit) {
    return NextResponse.json(
      { error: `Daily CV tailoring limit reached (${used}/${limit}). Free gets 1/day, Pro/Team 7/day.` },
      { status: 429 }
    );
  }
  await prisma.tailoringLog.create({ data: { userId: user.id } });
  const result = tailorCv(String(cvText), String(jobDescription));
  return NextResponse.json(result);
}
