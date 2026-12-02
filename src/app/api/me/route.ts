import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isOwner, ASSISTED_LIMITS, dayCount } from "@/lib/auth";
import { computePoints } from "@/lib/points";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in to see your dashboard." }, { status: 401 });

  const apps = await prisma.application.findMany({
    where: { userId: user.id },
    orderBy: { appliedAt: "desc" },
  });
  const score = computePoints(apps, user.dailyGoal);
  const byStatus: Record<string, number> = {};
  const byBoard: Record<string, number> = {};
  for (const a of apps) {
    byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
    byBoard[a.board] = (byBoard[a.board] ?? 0) + 1;
  }
  const used = await dayCount("assistedLog", user.id);
  const limit = isOwner(user) ? Infinity : ASSISTED_LIMITS[user.plan];

  return NextResponse.json({
    user: { name: user.name, email: user.email, plan: user.plan, dailyGoal: user.dailyGoal, isOwner: isOwner(user) },
    score,
    byStatus,
    byBoard,
    assisted: { used, limit: limit === Infinity ? "unlimited" : limit },
  });
}
