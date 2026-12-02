import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "applytrack_session";

export async function getSessionUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await prisma.session.create({ data: { token, userId, expiresAt } });
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    secure: process.env.NODE_ENV === "production",
  });
  return token;
}

export async function destroySession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { token } });
  cookies().delete(SESSION_COOKIE);
}

export function isOwner(user: { isOwner: boolean; email: string }) {
  const ownerEmail = (process.env.OWNER_EMAIL || "").toLowerCase();
  return user.isOwner || (ownerEmail !== "" && user.email.toLowerCase() === ownerEmail);
}

// Plan limits. The owner is exempt from all limits, server-side.
export const TAILOR_LIMITS = { FREE: 1, PRO: 7, TEAM: 7 } as const;
export const ASSISTED_LIMITS = { FREE: 2, PRO: 10, TEAM: 10 } as const;

export async function dayCount(
  model: "tailoringLog" | "assistedLog",
  userId: string
): Promise<number> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const where = { userId, createdAt: { gte: start } };
  if (model === "tailoringLog") return prisma.tailoringLog.count({ where });
  return prisma.assistedLog.count({ where });
}
