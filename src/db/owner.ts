import { eq } from "drizzle-orm";
import { db } from "@/db";
import { students } from "@/db/schema";
import type { Student } from "@/db/schema";
import { hashPassword } from "@/lib/password";
import { newId, slugifyHandle } from "@/lib/utils";

/**
 * حساب المالك يُنشأ مباشرة في قاعدة البيانات، وليس من نموذج التسجيل العام.
 * البيانات تأتي من OWNER_USERNAME وOWNER_PASSWORD وOWNER_NAME في البيئة.
 */
export async function ensureOwnerAccount(): Promise<Student | null> {
  const username = process.env.OWNER_USERNAME?.trim();
  const password = process.env.OWNER_PASSWORD;
  if (!username || !password) return null;

  const handle = slugifyHandle(username);
  const existing = await db.select().from(students).where(eq(students.handle, handle)).limit(1);
  if (existing[0]) return existing[0].role === "owner" ? existing[0] : null;

  const governorate = process.env.OWNER_GOVERNORATE?.trim() || "القاهرة";
  const row: Student = {
    id: newId("owner"),
    name: process.env.OWNER_NAME?.trim() || "مالك المنصة",
    handle,
    grade: "إدارة",
    city: governorate,
    phone: process.env.OWNER_PHONE?.trim() || null,
    governorate,
    accountType: "owner",
    gender: "unspecified",
    passwordHash: hashPassword(password),
    role: "owner",
    status: "active",
    bio: "حساب المالك — يُنشأ مباشرة في قاعدة البيانات",
    tone: "ink",
    points: 0,
    badges: ["مالك المنصة"],
    createdAt: new Date(),
  };

  await db.insert(students).values(row);
  return row;
}
