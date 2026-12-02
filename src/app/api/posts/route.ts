import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { user: { select: { name: true } } },
  });
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Log in to post." }, { status: 401 });
  const { body, imageUrl } = await req.json().catch(() => ({}));
  if (!body || String(body).trim().length === 0) {
    return NextResponse.json({ error: "Write something first." }, { status: 400 });
  }
  const post = await prisma.post.create({
    data: { userId: user.id, body: String(body).slice(0, 2000), imageUrl: String(imageUrl || "") },
  });
  return NextResponse.json({ post });
}
