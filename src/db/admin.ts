import { and, desc, eq, ilike, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminLogs, posts, replies, sessions, students } from "@/db/schema";
import { getAllSocialLinks } from "@/db/social";
import { getAnnouncement, getPointsConfig, invalidateLeaderboardCache } from "@/db/points";
import { invalidateBoardCaches } from "@/db/queries";
import type { AdminLog, AdminOverview, AdminPost, AdminReply, AdminUser } from "@/lib/admin-types";

/** لوحة المالك: كل البيانات والإحصاءات بحد أقصى ثابت عشان ما نحمّلش الداتابيز. */
export async function getAdminOverview(q?: string): Promise<AdminOverview> {
  const term = (q ?? "").trim().slice(0, 60);
  const pattern = term ? `%${term.replace(/[\\%_]/g, "\\$&")}%` : null;
  const userWhere = pattern
    ? or(ilike(students.name, pattern), ilike(students.handle, pattern), ilike(students.phone, pattern))
    : undefined;

  const [
    userRows,
    postRows,
    replyRows,
    logRows,
    socials,
    points,
    announcement,
    studentCount,
    postCount,
    requestCount,
    replyCount,
    hiddenCount,
  ] = await Promise.all([
    db
      .select({
        id: students.id,
        name: students.name,
        handle: students.handle,
        phone: students.phone,
        email: students.email,
        governorate: students.governorate,
        gender: students.gender,
        grade: students.grade,
        accountType: students.accountType,
        role: students.role,
        status: students.status,
        points: students.points,
        streakCount: students.streakCount,
        longestStreak: students.longestStreak,
        avatarKey: students.avatarKey,
        createdAt: students.createdAt,
      })
      .from(students)
      .where(userWhere)
      .orderBy(desc(students.createdAt))
      .limit(200),
    db
      .select({
        id: posts.id,
        title: posts.title,
        body: posts.body,
        kind: posts.kind,
        subject: posts.subject,
        status: posts.status,
        moderationStatus: posts.moderationStatus,
        createdAt: posts.createdAt,
        authorName: students.name,
        authorHandle: students.handle,
      })
      .from(posts)
      .innerJoin(students, eq(posts.studentId, students.id))
      .orderBy(desc(posts.createdAt))
      .limit(100),
    db
      .select({
        id: replies.id,
        postId: replies.postId,
        postTitle: posts.title,
        body: replies.body,
        isAccepted: replies.isAccepted,
        createdAt: replies.createdAt,
        authorName: students.name,
        authorHandle: students.handle,
      })
      .from(replies)
      .innerJoin(posts, eq(replies.postId, posts.id))
      .innerJoin(students, eq(replies.studentId, students.id))
      .orderBy(desc(replies.createdAt))
      .limit(100),
    db
      .select({
        id: adminLogs.id,
        actorHandle: students.handle,
        action: adminLogs.action,
        targetType: adminLogs.targetType,
        targetId: adminLogs.targetId,
        details: adminLogs.details,
        createdAt: adminLogs.createdAt,
      })
      .from(adminLogs)
      .leftJoin(students, eq(adminLogs.actorId, students.id))
      .orderBy(desc(adminLogs.createdAt))
      .limit(100),
    getAllSocialLinks(),
    getPointsConfig(),
    getAnnouncement(),
    db.select({ total: sql<number>`count(*)::int` }).from(students).where(ne(students.role, "owner")),
    db.select({ total: sql<number>`count(*)::int` }).from(posts),
    db.select({ total: sql<number>`count(*)::int` }).from(posts).where(eq(posts.kind, "request")),
    db.select({ total: sql<number>`count(*)::int` }).from(replies),
    db.select({ total: sql<number>`count(*)::int` }).from(posts).where(eq(posts.moderationStatus, "hidden")),
  ]);

  const users: AdminUser[] = userRows.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }));
  const postsOut: AdminPost[] = postRows.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() }));
  const repliesOut: AdminReply[] = replyRows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
  const logs: AdminLog[] = logRows.map((l) => ({
    id: l.id,
    actorHandle: l.actorHandle,
    action: l.action,
    targetType: l.targetType,
    targetId: l.targetId,
    details: l.details,
    createdAt: l.createdAt.toISOString(),
  }));

  return {
    stats: {
      students: studentCount[0]?.total ?? 0,
      posts: postCount[0]?.total ?? 0,
      requests: requestCount[0]?.total ?? 0,
      replies: replyCount[0]?.total ?? 0,
      hidden: hiddenCount[0]?.total ?? 0,
    },
    users,
    posts: postsOut,
    replies: repliesOut,
    socials,
    points,
    announcement,
    logs,
  };
}

/* ---------------- إجراءات على المستخدمين ---------------- */

export async function getUserMeta(id: string): Promise<{ id: string; role: string } | null> {
  const rows = await db
    .select({ id: students.id, role: students.role })
    .from(students)
    .where(eq(students.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function userExists(id: string): Promise<boolean> {
  return Boolean(await getUserMeta(id));
}

export async function setUserStatus(id: string, status: "active" | "suspended"): Promise<boolean> {
  const rows = await db
    .update(students)
    .set({ status })
    .where(and(eq(students.id, id), ne(students.role, "owner")))
    .returning({ id: students.id });
  if (rows.length > 0) {
    if (status === "suspended") await db.delete(sessions).where(eq(sessions.studentId, id));
    invalidateBoardCaches();
    invalidateLeaderboardCache();
  }
  return rows.length > 0;
}

export async function setUserRole(id: string, role: "student" | "moderator"): Promise<boolean> {
  const rows = await db
    .update(students)
    .set({ role })
    .where(and(eq(students.id, id), ne(students.role, "owner")))
    .returning({ id: students.id });
  return rows.length > 0;
}

export async function updateUser(
  id: string,
  data: { name?: string; grade?: string; governorate?: string; city?: string; gender?: string; avatarKey?: string | null },
): Promise<boolean> {
  const rows = await db.update(students).set(data).where(eq(students.id, id)).returning({ id: students.id });
  if (rows.length > 0) invalidateLeaderboardCache();
  return rows.length > 0;
}

export async function setUserPassword(id: string, passwordHash: string): Promise<boolean> {
  const rows = await db.update(students).set({ passwordHash }).where(eq(students.id, id)).returning({ id: students.id });
  if (rows.length > 0) await db.delete(sessions).where(eq(sessions.studentId, id));
  return rows.length > 0;
}

export async function resetStreak(id: string): Promise<boolean> {
  const rows = await db
    .update(students)
    .set({ streakCount: 0, lastActiveDate: null })
    .where(eq(students.id, id))
    .returning({ id: students.id });
  if (rows.length > 0) invalidateLeaderboardCache();
  return rows.length > 0;
}

export async function deleteUser(id: string): Promise<boolean> {
  const rows = await db
    .delete(students)
    .where(and(eq(students.id, id), ne(students.role, "owner")))
    .returning({ id: students.id });
  if (rows.length > 0) {
    invalidateBoardCaches();
    invalidateLeaderboardCache();
  }
  return rows.length > 0;
}

/* ---------------- إجراءات على المحتوى ---------------- */

export async function setPostModeration(id: string, moderationStatus: "visible" | "hidden"): Promise<boolean> {
  const rows = await db.update(posts).set({ moderationStatus }).where(eq(posts.id, id)).returning({ id: posts.id });
  if (rows.length > 0) invalidateBoardCaches();
  return rows.length > 0;
}

export async function setPostStatus(id: string, status: "open" | "solved"): Promise<boolean> {
  const rows = await db.update(posts).set({ status }).where(eq(posts.id, id)).returning({ id: posts.id });
  if (rows.length > 0) invalidateBoardCaches();
  return rows.length > 0;
}

export async function updatePost(id: string, title: string, body: string): Promise<boolean> {
  const rows = await db.update(posts).set({ title, body }).where(eq(posts.id, id)).returning({ id: posts.id });
  return rows.length > 0;
}

export async function deletePost(id: string): Promise<boolean> {
  const rows = await db.delete(posts).where(eq(posts.id, id)).returning({ id: posts.id });
  if (rows.length > 0) invalidateBoardCaches();
  return rows.length > 0;
}

export async function deleteReply(id: string): Promise<boolean> {
  const rows = await db.delete(replies).where(eq(replies.id, id)).returning({ id: replies.id });
  if (rows.length > 0) invalidateBoardCaches();
  return rows.length > 0;
}
