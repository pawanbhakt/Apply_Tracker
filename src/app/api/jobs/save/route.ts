import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in first." }, { status: 401 });
  const { title, company, location, url, source } = await req.json().catch(() => ({}));
  if (!title || !url) return NextResponse.json({ error: "A job needs a title and a link." }, { status: 400 });
  const saved = await prisma.savedJob.upsert({
    where: { userId_url: { userId: user.id, url: String(url) } },
    update: {},
    create: {
      userId: user.id,
      title: String(title),
      company: String(company || ""),
      location: String(location || ""),
      url: String(url),
      source: String(source || "Adzuna"),
    },
  });
  return NextResponse.json({ saved });
}
