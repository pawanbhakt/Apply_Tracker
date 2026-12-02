import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { name, email, password, targetRoles, location, dailyGoal, plan } = body;
  if (!name || !email || !password || password.length < 8) {
    return NextResponse.json({ error: "Name, email and a password of 8+ characters are required." }, { status: 400 });
  }
  const existing = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
  if (existing) return NextResponse.json({ error: "An account with that email already exists." }, { status: 400 });

  const ownerEmail = (process.env.OWNER_EMAIL || "").toLowerCase();
  const userCount = await prisma.user.count();
  const isOwner = userCount === 0 || String(email).toLowerCase() === ownerEmail;

  const user = await prisma.user.create({
    data: {
      name: String(name),
      email: String(email).toLowerCase(),
      passwordHash: await bcrypt.hash(String(password), 10),
      targetRoles: String(targetRoles || ""),
      location: String(location || ""),
      dailyGoal: Number(dailyGoal) || 5,
      plan: ["FREE", "PRO", "TEAM"].includes(plan) ? plan : "FREE",
      isOwner,
    },
  });
  await prisma.siteEvent.create({ data: { type: "signup" } });
  await createSession(user.id);
  return NextResponse.json({ ok: true, user: { id: user.id, name: user.name, plan: user.plan, isOwner } });
}
