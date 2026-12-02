import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Records a lightweight site event (visit / signup / login) for the
// Admin analytics. No personal data is stored with these events.
export async function POST(req: Request) {
  const { type } = await req.json().catch(() => ({}));
  if (!["visit", "signup", "login"].includes(type)) {
    return NextResponse.json({ error: "Invalid event type." }, { status: 400 });
  }
  try {
    await prisma.siteEvent.create({ data: { type } });
  } catch {
    // Analytics must never break the page.
  }
  return NextResponse.json({ ok: true });
}
