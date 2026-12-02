import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const applications = await prisma.application.findMany({
    where: { userId: user.id },
    orderBy: { appliedAt: "desc" },
    take: 200,
  });
  return NextResponse.json({ applications });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { company, role } = body;
  if (!company || !role) return NextResponse.json({ error: "Company and role are required." }, { status: 400 });
  const app = await prisma.application.create({
    data: {
      userId: user.id,
      company: String(company),
      role: String(role),
      board: String(body.board || "Other"),
      location: String(body.location || ""),
      status: ["APPLIED", "SHORTLISTED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED"].includes(body.status) ? body.status : "APPLIED",
      cvUsed: String(body.cvUsed || ""),
      jobUrl: String(body.jobUrl || ""),
      notes: String(body.notes || ""),
    },
  });
  return NextResponse.json({ application: app });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const { id, status } = await req.json().catch(() => ({}));
  if (!["APPLIED", "SHORTLISTED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED"].includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  const app = await prisma.application.updateMany({
    where: { id: String(id), userId: user.id },
    data: { status },
  });
  return NextResponse.json({ updated: app.count });
}
