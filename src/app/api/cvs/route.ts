import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isOwner, TAILOR_LIMITS, dayCount } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const cvs = await prisma.cv.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  const used = await dayCount("tailoringLog", user.id);
  const limit = isOwner(user) ? Infinity : TAILOR_LIMITS[user.plan];
  return NextResponse.json({ cvs, tailoring: { used, limit: limit === Infinity ? "unlimited" : limit } });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const { name, content } = await req.json().catch(() => ({}));
  if (!name || !content) return NextResponse.json({ error: "A CV needs a name and text." }, { status: 400 });
  const cv = await prisma.cv.create({ data: { userId: user.id, name: String(name), content: String(content) } });
  return NextResponse.json({ cv });
}
