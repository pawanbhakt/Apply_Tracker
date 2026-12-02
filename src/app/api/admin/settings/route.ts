import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isOwner } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !isOwner(user)) {
    return NextResponse.json({ error: "Admin access only." }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));

  if (body.announcement?.title) {
    await prisma.announcement.create({
      data: { title: String(body.announcement.title), body: String(body.announcement.body || "") },
    });
    return NextResponse.json({ ok: true });
  }
  for (const key of ["pro_price", "team_price", "email_sync_enabled", "job_board_enabled"]) {
    if (body[key] !== undefined) {
      await prisma.setting.upsert({
        where: { key },
        update: { value: String(body[key]) },
        create: { key, value: String(body[key]) },
      });
    }
  }
  return NextResponse.json({ ok: true });
}
