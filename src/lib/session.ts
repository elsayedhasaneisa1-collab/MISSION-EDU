import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { and, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, students } from "@/db/schema";
import type { Student } from "@/db/schema";

export const SESSION_COOKIE = "mission_edu_session";
const SESSION_DAYS = 30;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function shouldUseSecureCookie(): Promise<boolean> {
  if (process.env.COOKIE_SECURE === "false") return false;
  try {
    const hdrs = await headers();
    const proto = hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
    const host = (hdrs.get("x-forwarded-host") || hdrs.get("host") || "").toLowerCase();
    const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
    if (isLocal) return false;
    if (proto === "https") return true;
    if (proto === "http") return false;
  } catch {
    // fallback below
  }
  return process.env.COOKIE_SECURE === "true";
}

/** يرجع المستخدم فقط إذا كانت الجلسة صحيحة والحساب غير موقوف. */
export async function getSessionStudent(): Promise<Student | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const rows = await db
      .select({ student: students })
      .from(sessions)
      .innerJoin(students, eq(sessions.studentId, students.id))
      .where(
        and(
          eq(sessions.tokenHash, hashToken(token)),
          gt(sessions.expiresAt, new Date()),
          eq(students.status, "active"),
        ),
      )
      .limit(1);

    return rows[0]?.student ?? null;
  } catch (error) {
    console.error("[session] failed to read session:", error instanceof Error ? error.message : error);
    return null;
  }
}

export async function getSessionStudentId(): Promise<string | null> {
  return (await getSessionStudent())?.id ?? null;
}

export async function getCurrentStudent(): Promise<Student | null> {
  return getSessionStudent();
}

export async function requireOwner(): Promise<Student | null> {
  const student = await getCurrentStudent();
  return student?.role === "owner" ? student : null;
}

export async function setSession(studentId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({
    tokenHash: hashToken(token),
    studentId,
    expiresAt,
    createdAt: new Date(),
  });

  const secure = await shouldUseSecureCookie();
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
    } catch {}
  }
  jar.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}
