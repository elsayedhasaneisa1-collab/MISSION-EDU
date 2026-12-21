import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, students } from "@/db/schema";
import type { Student } from "@/db/schema";

export const SESSION_COOKIE = "mission_edu_session";
const SESSION_DAYS = 30;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * التحقق من الجلسة يتم من الداتابيز في كل طلب حساس.
 * لا نخزّن صلاحيات أو حالات حساب في الذاكرة؛ الإيقاف وتغيير كلمة المرور
 * لازم يشتغلوا فوراً عبر كل Routes ونسخ السيرفر.
 */
export async function getSessionStudent(): Promise<Student | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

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

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  }
  jar.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}
