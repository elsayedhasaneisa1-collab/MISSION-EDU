import { eq } from "drizzle-orm";
import { db } from "@/db";
import { students } from "@/db/schema";
import type { Student } from "@/db/schema";
import { hashPassword } from "@/lib/password";
import { newId, slugifyHandle } from "@/lib/utils";

export const OWNER_EMAIL = (process.env.OWNER_EMAIL?.trim() || "elsayedhasaneisa1@gmail.com").toLowerCase();
export const OWNER_USERNAME = process.env.OWNER_USERNAME?.trim() || "elsayedhasaneisa";
export const OWNER_NAME = process.env.OWNER_NAME?.trim() || "EL-sayed Hasan";

/**
 * يضمن وجود حساب المالك. كلمة المرور تُقرأ من OWNER_PASSWORD فقط على الخادم.
 * ملف database/mission-edu.sql ينشئ المالك أيضاً بهاش كلمة المرور المطلوبة.
 */
async function ensureOwnerAccountOnce(): Promise<Student | null> {
  const byEmail = await db.select().from(students).where(eq(students.email, OWNER_EMAIL)).limit(1);
  if (byEmail[0]) {
    if (byEmail[0].role === "owner") return byEmail[0];
    const [promoted] = await db.update(students).set({ role: "owner", accountType: "owner", status: "active" }).where(eq(students.id, byEmail[0].id)).returning();
    return promoted ?? null;
  }

  const password = process.env.OWNER_PASSWORD;
  if (!password) return null;

  const handle = slugifyHandle(OWNER_USERNAME);
  const row: Student = {
    id: newId("owner"),
    name: OWNER_NAME,
    handle,
    grade: "إدارة",
    city: process.env.OWNER_GOVERNORATE?.trim() || "القاهرة",
    phone: process.env.OWNER_PHONE?.trim() || null,
    email: OWNER_EMAIL,
    governorate: process.env.OWNER_GOVERNORATE?.trim() || "القاهرة",
    accountType: "owner",
    gender: "unspecified",
    passwordHash: hashPassword(password),
    role: "owner",
    status: "active",
    bio: "حساب المالك — يُنشأ من قاعدة البيانات",
    tone: "ink",
    points: 0,
    streakCount: 0,
    longestStreak: 0,
    lastActiveDate: null,
    avatarKey: "boy-01",
    badges: ["مالك المنصة"],
    createdAt: new Date(),
  };

  await db.insert(students).values(row);
  return row;
}

let ownerCache: Student | null = null;

/** يفحص/ينشئ المالك مرة واحدة لكل عملية سيرفر، عشان ما نضربش الداتابيز في كل طلب. */
export async function ensureOwnerAccount(): Promise<Student | null> {
  if (ownerCache) return ownerCache;
  const owner = await ensureOwnerAccountOnce();
  if (owner) ownerCache = owner;
  return owner;
}
