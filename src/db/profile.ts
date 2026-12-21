import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sessions, students } from "@/db/schema";

export async function setAvatarKey(studentId: string, avatarKey: string): Promise<void> {
  await db.update(students).set({ avatarKey }).where(eq(students.id, studentId));
}

/** تغيير كلمة المرور بيلغي كل جلسات الحساب (الجهاز الحالي كمان لازم يسجل دخول تاني). */
export async function setPasswordHash(studentId: string, passwordHash: string): Promise<void> {
  await db.update(students).set({ passwordHash }).where(eq(students.id, studentId));
  await db.delete(sessions).where(eq(sessions.studentId, studentId));
}
