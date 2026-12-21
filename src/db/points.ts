import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminLogs, appSettings, pointEvents, students } from "@/db/schema";
import { newId } from "@/lib/utils";
import { cairoDay, sanitizePointsConfig, type PointsConfig } from "@/lib/gamification";

/**
 * كل عمليات النقاط والاستريك والإعدادات.
 * - كل حركة نقاط = سطر في point_events + تحديث الرصيد في نفس الـ transaction.
 * - الإعدادات والـ leaderboard مخزنين في الذاكرة لفترة قصيرة عشان نوفر الداتابيز.
 */

const SETTINGS_TTL_MS = 30_000;
const LEADERBOARD_TTL_MS = 60_000;
const LEADERBOARD_SIZE = 50;

export type Announcement = { text: string; active: boolean };

export type LeaderRow = {
  id: string;
  name: string;
  handle: string;
  grade: string;
  gender: string;
  governorate: string | null;
  avatarKey: string | null;
  points: number;
  streakCount: number;
  badges: string[];
};

export type LedgerRow = { id: string; delta: number; reason: string; createdAt: string };

export type CheckInResult = { alreadyDone: boolean; awarded: number; streak: number; longestStreak: number };

type Entry<T> = { at: number; value: T };
let pointsCache: Entry<PointsConfig> | null = null;
let announcementCache: Entry<Announcement> | null = null;
let leaderboardCache: Entry<LeaderRow[]> | null = null;

function fresh<T>(entry: Entry<T> | null, ttl: number): T | null {
  return entry && Date.now() - entry.at < ttl ? entry.value : null;
}

async function readSetting(key: string): Promise<unknown> {
  const rows = await db.select({ value: appSettings.value }).from(appSettings).where(eq(appSettings.key, key)).limit(1);
  return rows[0]?.value;
}

async function writeSetting(key: string, value: unknown): Promise<void> {
  await db
    .insert(appSettings)
    .values({ key, value, updatedAt: new Date() })
    .onConflictDoUpdate({ target: appSettings.key, set: { value, updatedAt: new Date() } });
}

export function sanitizeAnnouncement(input: unknown): Announcement {
  const source = (input && typeof input === "object" ? input : {}) as { text?: unknown; active?: unknown };
  const text = typeof source.text === "string" ? source.text.trim().slice(0, 240) : "";
  return { text, active: source.active === true && text.length > 0 };
}

/* ---------------- الإعدادات ---------------- */

export async function getPointsConfig(): Promise<PointsConfig> {
  const cached = fresh(pointsCache, SETTINGS_TTL_MS);
  if (cached) return cached;
  const value = sanitizePointsConfig(await readSetting("points"));
  pointsCache = { at: Date.now(), value };
  return value;
}

export async function savePointsConfig(input: unknown): Promise<PointsConfig> {
  const value = sanitizePointsConfig(input);
  await writeSetting("points", value);
  pointsCache = null;
  return value;
}

export async function getAnnouncement(): Promise<Announcement> {
  const cached = fresh(announcementCache, SETTINGS_TTL_MS);
  if (cached) return cached;
  const value = sanitizeAnnouncement(await readSetting("announcement"));
  announcementCache = { at: Date.now(), value };
  return value;
}

export async function saveAnnouncement(input: unknown): Promise<Announcement> {
  const value = sanitizeAnnouncement(input);
  await writeSetting("announcement", value);
  announcementCache = null;
  return value;
}

/* ---------------- النقاط ---------------- */

/** يضيف/يخصم نقاط مع سجل كامل. الرصيد مش بيقل عن صفر. */
export function invalidateLeaderboardCache(): void {
  leaderboardCache = null;
}

export async function awardPoints(studentId: string, delta: number, reason: string, meta?: Record<string, unknown>): Promise<void> {
  if (!Number.isInteger(delta) || delta === 0) return;
  await db.transaction(async (tx) => {
    await tx.insert(pointEvents).values({
      id: newId("pev"),
      studentId,
      delta,
      reason: reason.slice(0, 32),
      meta: meta ? JSON.stringify(meta).slice(0, 500) : null,
      createdAt: new Date(),
    });
    await tx
      .update(students)
      .set({ points: sql`greatest(${students.points} + ${delta}, 0)` })
      .where(eq(students.id, studentId));
  });
  leaderboardCache = null;
}

/**
 * تسجيل الدخول اليومي + الاستريك.
 * بيتقفل صف الطالب (FOR UPDATE) عشان مفيش نقاط تتكرر لو الطلب اتعمل مرتين في نفس الوقت.
 */
export async function dailyCheckIn(studentId: string): Promise<CheckInResult> {
  const today = cairoDay();
  const yesterday = cairoDay(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const cfg = await getPointsConfig();

  return db.transaction(async (tx) => {
    const rows = await tx
      .select({ lastDay: students.lastActiveDate, streak: students.streakCount, longest: students.longestStreak })
      .from(students)
      .where(eq(students.id, studentId))
      .limit(1)
      .for("update");

    const me = rows[0];
    if (!me) throw new Error("student not found");

    if (me.lastDay === today) {
      return { alreadyDone: true, awarded: 0, streak: me.streak, longestStreak: me.longest };
    }

    const streak = me.lastDay === yesterday ? me.streak + 1 : 1;
    const longest = Math.max(me.longest, streak);
    const bonus =
      cfg.daily +
      Math.min(streak, cfg.streakCap) * cfg.streakStep +
      (streak === 7 ? cfg.milestone7 : 0) +
      (streak === 30 ? cfg.milestone30 : 0);

    await tx
      .update(students)
      .set({
        lastActiveDate: today,
        streakCount: streak,
        longestStreak: longest,
        points: sql`${students.points} + ${bonus}`,
      })
      .where(eq(students.id, studentId));

    await tx.insert(pointEvents).values({
      id: newId("pev"),
      studentId,
      delta: bonus,
      reason: "daily",
      meta: JSON.stringify({ streak }),
      createdAt: new Date(),
    });

    leaderboardCache = null;
    return { alreadyDone: false, awarded: bonus, streak, longestStreak: longest };
  });
}

/* ---------------- المتصدرين ---------------- */

export async function getLeaderboard(limit = 10): Promise<LeaderRow[]> {
  const size = Math.min(Math.max(1, Math.floor(limit)), LEADERBOARD_SIZE);
  let rows = fresh(leaderboardCache, LEADERBOARD_TTL_MS);
  if (!rows) {
    rows = await db
      .select({
        id: students.id,
        name: students.name,
        handle: students.handle,
        grade: students.grade,
        gender: students.gender,
        governorate: students.governorate,
        avatarKey: students.avatarKey,
        points: students.points,
        streakCount: students.streakCount,
        badges: students.badges,
      })
      .from(students)
      .where(and(ne(students.role, "owner"), eq(students.status, "active")))
      .orderBy(desc(students.points), asc(students.createdAt))
      .limit(LEADERBOARD_SIZE);
    leaderboardCache = { at: Date.now(), value: rows };
  }
  return rows.slice(0, size);
}

/* ---------------- السجلات ---------------- */

export async function getLedger(studentId: string, limit = 20): Promise<LedgerRow[]> {
  const rows = await db
    .select({ id: pointEvents.id, delta: pointEvents.delta, reason: pointEvents.reason, createdAt: pointEvents.createdAt })
    .from(pointEvents)
    .where(eq(pointEvents.studentId, studentId))
    .orderBy(desc(pointEvents.createdAt))
    .limit(Math.min(Math.max(1, limit), 50));
  return rows.map((r) => ({ id: r.id, delta: r.delta, reason: r.reason, createdAt: r.createdAt.toISOString() }));
}

export async function logAdmin(actorId: string, action: string, targetType: string, targetId: string, details?: string): Promise<void> {
  await db.insert(adminLogs).values({
    id: newId("log"),
    actorId,
    action: action.slice(0, 48),
    targetType: targetType.slice(0, 24),
    targetId: targetId.slice(0, 64),
    details: details ? details.slice(0, 300) : null,
    createdAt: new Date(),
  });
}
