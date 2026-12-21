import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts, replies, students } from "@/db/schema";
import type { AdminOverview } from "@/lib/admin-types";
import { getAllSocialLinks } from "@/db/social";

export async function getAdminOverview(): Promise<AdminOverview> {
  const [userRows, postRows, studentCount, postCount, requestCount, replyCount, hiddenCount] = await Promise.all([
    db
      .select({
        id: students.id,
        name: students.name,
        handle: students.handle,
        phone: students.phone,
        governorate: students.governorate,
        accountType: students.accountType,
        gender: students.gender,
        role: students.role,
        status: students.status,
        points: students.points,
        createdAt: students.createdAt,
      })
      .from(students)
      .orderBy(desc(students.createdAt))
      .limit(100),
    db
      .select({
        id: posts.id,
        title: posts.title,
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
    db.select({ total: sql<number>`count(*)::int` }).from(students).where(ne(students.role, "owner")),
    db.select({ total: sql<number>`count(*)::int` }).from(posts),
    db.select({ total: sql<number>`count(*)::int` }).from(posts).where(eq(posts.kind, "request")),
    db.select({ total: sql<number>`count(*)::int` }).from(replies),
    db.select({ total: sql<number>`count(*)::int` }).from(posts).where(eq(posts.moderationStatus, "hidden")),
  ]);

  const socials = await getAllSocialLinks();

  return {
    socials,
    stats: {
      students: studentCount[0]?.total ?? 0,
      posts: postCount[0]?.total ?? 0,
      requests: requestCount[0]?.total ?? 0,
      replies: replyCount[0]?.total ?? 0,
      hidden: hiddenCount[0]?.total ?? 0,
    },
    users: userRows.map((user) => ({ ...user, createdAt: user.createdAt.toISOString() })),
    posts: postRows.map((post) => ({ ...post, createdAt: post.createdAt.toISOString() })),
  };
}

export async function setUserStatus(id: string, status: "active" | "suspended") {
  const rows = await db
    .update(students)
    .set({ status })
    .where(and(eq(students.id, id), ne(students.role, "owner")))
    .returning({ id: students.id });
  return rows.length > 0;
}

export async function setPostModeration(id: string, moderationStatus: "visible" | "hidden") {
  const rows = await db
    .update(posts)
    .set({ moderationStatus })
    .where(eq(posts.id, id))
    .returning({ id: posts.id });
  return rows.length > 0;
}

export async function setPostStatus(id: string, status: "open" | "solved") {
  const rows = await db.update(posts).set({ status }).where(eq(posts.id, id)).returning({ id: posts.id });
  return rows.length > 0;
}

export async function deletePost(id: string) {
  const rows = await db.delete(posts).where(eq(posts.id, id)).returning({ id: posts.id });
  return rows.length > 0;
}
