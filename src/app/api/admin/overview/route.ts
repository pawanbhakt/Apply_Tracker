import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isOwner } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !isOwner(user)) {
    return NextResponse.json({ error: "Admin access only." }, { status: 403 });
  }
  const [users, applications, cvs, posts] = await Promise.all([
    prisma.user.count(),
    prisma.application.count(),
    prisma.cv.count(),
    prisma.post.count(),
  ]);
  const settingsRows = await prisma.setting.findMany();
  const settings = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [visitorsToday, signupsToday, loginsToday, totalVisits] = await Promise.all([
    prisma.siteEvent.count({ where: { type: "visit", createdAt: { gte: start } } }),
    prisma.siteEvent.count({ where: { type: "signup", createdAt: { gte: start } } }),
    prisma.siteEvent.count({ where: { type: "login", createdAt: { gte: start } } }),
    prisma.siteEvent.count({ where: { type: "visit" } }),
  ]);
  const conversion = totalVisits > 0 ? Math.min(100, Math.round((signupsToday / Math.max(1, visitorsToday)) * 100)) : 0;

  const byDay: { day: string; visits: number; signups: number; logins: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const [visits, signups, logins] = await Promise.all([
      prisma.siteEvent.count({ where: { type: "visit", createdAt: { gte: d, lt: next } } }),
      prisma.siteEvent.count({ where: { type: "signup", createdAt: { gte: d, lt: next } } }),
      prisma.siteEvent.count({ where: { type: "login", createdAt: { gte: d, lt: next } } }),
    ]);
    byDay.push({ day: d.toISOString().slice(0, 10), visits, signups, logins });
  }

  const latestSignups = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { id: true, name: true, email: true, plan: true, createdAt: true },
  });

  return NextResponse.json({
    overview: { users, applications, cvs, posts },
    settings,
    analytics: { visitorsToday, signupsToday, loginsToday, totalVisits, conversion, byDay },
    latestSignups,
  });
}
