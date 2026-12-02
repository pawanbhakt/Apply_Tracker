import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isOwner } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !isOwner(user)) {
    return NextResponse.json({ error: "Admin access only." }, { status: 403 });
  }
  const apps = await prisma.application.findMany({
    orderBy: { appliedAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
  });
  const esc = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [
    "user,company,role,board,location,status,cv_used,applied_at",
    ...apps.map((a) =>
      [a.user.email, a.company, a.role, a.board, a.location, a.status, a.cvUsed, a.appliedAt.toISOString()]
        .map(esc)
        .join(",")
    ),
  ].join("\n");
  return new NextResponse(csv, {
    headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=applications.csv" },
  });
}
