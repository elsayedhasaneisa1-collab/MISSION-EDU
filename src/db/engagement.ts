import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { pointEvents, posts, reactions, replies, students } from "@/db/schema";
import { cairoDay, type StudentStats } from "@/lib/gamification";

/**
 * استعلامات الميزات الإضافية: الشارات، أوائل الأسبوع، مهام اليوم، المنشورات المحفوظة.
 * كلها قراءة فقط وبحدود ثابتة للمحافظة على موارد قاعدة البيانات.
 */

export async function getStudentStats(studentId: string): Promise<StudentStats> {
  const [counts] = await db
    .select({
      lessons: sql<number>`count(*) filter (where ${posts.kind} = 'lesson')::int`,
      requests: sql<number>`count(*) filter (where ${posts.kind} = 'request')::int`,
    })
    .from(posts)
    .where(and(eq(posts.studentId, studentId), eq(posts.moderationStatus, "visible")));

  const [replyCounts] = await db
    .select({
      total: sql<number>`count(*)::int`,
      accepted: sql<number>`count(*) filter (where ${replies.isAccepted})::int`,
    })
    .from(replies)
    .where(eq(replies.studentId, studentId));

  const [likeCounts] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(reactions)
    .innerJoin(posts, eq(reactions.postId, posts.id))
    .where(and(eq(posts.studentId, studentId), eq(reactions.kind, "like"), ne(reactions.studentId, studentId)));

  const [savedCounts] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(reactions)
    .where(and(eq(reactions.studentId, studentId), eq(reactions.kind, "save")));

  return {
    lessons: counts?.lessons ?? 0,
    requests: counts?.requests ?? 0,
    replies: replyCounts?.total ?? 0,
    accepted: replyCounts?.accepted ?? 0,
    likesReceived: likeCounts?.total ?? 0,
    saved: savedCounts?.total ?? 0,
  };
}

export type SavedPost = {
  id: string;
  title: string;
  subject: string;
  kind: string;
};

export async function getSavedPosts(studentId: string, limit = 8): Promise<SavedPost[]> {
  const rows = await db
    .select({ id: posts.id, title: posts.title, subject: posts.subject, kind: posts.kind })
    .from(reactions)
    .innerJoin(posts, eq(reactions.postId, posts.id))
    .where(
      and(
        eq(reactions.studentId, studentId),
        eq(reactions.kind, "save"),
        eq(posts.moderationStatus, "visible"),
      ),
    )
    .orderBy(desc(reactions.createdAt))
    .limit(limit);
  return rows;
}

export type TodayActivity = { daily: boolean; lessons: number; requests: number; replies: number; accepted: number };

/** عدد أحداث النقاط اليوم بتوقيت القاهرة (للمهام اليومية فقط). */
export async function getTodayActivity(studentId: string): Promise<TodayActivity> {
  const rows = await db
    .select({ reason: pointEvents.reason, total: sql<number>`count(*)::int` })
    .from(pointEvents)
    .where(
      and(
        eq(pointEvents.studentId, studentId),
        sql`(${pointEvents.createdAt} AT TIME ZONE 'Africa/Cairo')::date = ${cairoDay()}::date`,
      ),
    )
    .groupBy(pointEvents.reason);

  const map = new Map(rows.map((row) => [row.reason, row.total]));
  return {
    daily: (map.get("daily") ?? 0) > 0,
    lessons: map.get("lesson") ?? 0,
    requests: map.get("request") ?? 0,
    replies: map.get("reply") ?? 0,
    accepted: map.get("accepted") ?? 0,
  };
}

export type WeeklyLeaderRow = {
  id: string;
  name: string;
  handle: string;
  grade: string;
  gender: string;
  governorate: string | null;
  avatarKey: string | null;
  points: number;
  streakCount: number;
  weekly: number;
};

/** أوائل آخر 7 أيام حسب النقاط المكتسبة (وليس الرصيد التراكمي). */
export async function getWeeklyLeaderboard(limit = 10): Promise<WeeklyLeaderRow[]> {
  const size = Math.min(Math.max(1, Math.floor(limit)), 50);
  const rows = await db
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
      weekly: sql<number>`coalesce(sum(${pointEvents.delta}) filter (where ${pointEvents.delta} > 0), 0)::int`,
    })
    .from(pointEvents)
    .innerJoin(students, eq(pointEvents.studentId, students.id))
    .where(
      and(
        ne(students.role, "owner"),
        eq(students.status, "active"),
        sql`${pointEvents.createdAt} >= now() - interval '7 days'`,
      ),
    )
    .groupBy(
      students.id,
      students.name,
      students.handle,
      students.grade,
      students.gender,
      students.governorate,
      students.avatarKey,
      students.points,
      students.streakCount,
    )
    .orderBy(desc(sql`coalesce(sum(${pointEvents.delta}) filter (where ${pointEvents.delta} > 0), 0)`), desc(students.points))
    .limit(size);

  return rows;
}
