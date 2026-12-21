import { and, desc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts, reactions, replies, students } from "@/db/schema";
import type { Post, PostKind, ReactionKind, Student } from "@/db/schema";
import { newId, parseYouTubeId, sanitizeText, slugifyHandle } from "@/lib/utils";
import { ensureOwnerAccount } from "@/db/owner";
import { awardPoints, getLeaderboard, getPointsConfig } from "@/db/points";
import { defaultAvatarKey } from "@/lib/gamification";

/* ============================================================
   أنواع البيانات المرجّعة للواجهة
   ============================================================ */

export type { FeedAuthor, FeedPost, FeedReply } from "@/lib/board-types";
import type { FeedAuthor, FeedPost, FeedReply } from "@/lib/board-types";

const AUTHOR_COLUMNS = {
  id: students.id,
  name: students.name,
  handle: students.handle,
  grade: students.grade,
  city: students.city,
  avatarKey: students.avatarKey,
  governorate: students.governorate,
  gender: students.gender,
  tone: students.tone,
  points: students.points,
  badges: students.badges,
};

/* ============================================================
   القراءة
   ============================================================ */

export type FeedFilters = {
  kind?: PostKind | "all";
  subject?: string;
  grade?: string;
  q?: string;
  viewerId?: string | null;
  limit?: number;
};

export async function getFeed(filters: FeedFilters = {}): Promise<FeedPost[]> {
  const { kind = "all", subject, grade, q, viewerId = null, limit = 24 } = filters;

  const conditions = [
    eq(posts.moderationStatus, "visible"),
    ne(students.status, "suspended"),
    ne(students.role, "owner"),
  ];
  if (kind === "lesson" || kind === "request") conditions.push(eq(posts.kind, kind));
  const cleanSubject = sanitizeText(subject, 60);
  const cleanGrade = sanitizeText(grade, 40);
  const cleanQuery = sanitizeText(q, 80);
  if (cleanSubject && cleanSubject !== "الكل") conditions.push(eq(posts.subject, cleanSubject));
  if (cleanGrade && cleanGrade !== "الكل") conditions.push(eq(posts.grade, cleanGrade));
  if (cleanQuery.length > 1) {
    const escaped = cleanQuery.replace(/[\\%_]/g, "\\$&");
    const like = `%${escaped}%`;
    const searchCondition = or(ilike(posts.title, like), ilike(posts.body, like), ilike(posts.subject, like));
    if (searchCondition) conditions.push(searchCondition);
  }

  const rows = await db
    .select({ post: posts, author: AUTHOR_COLUMNS })
    .from(posts)
    .innerJoin(students, eq(posts.studentId, students.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(posts.createdAt))
    .limit(limit);

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.post.id);

  const [replyRows, likeRows, saveRows, viewerRows] = await Promise.all([
    db
      .select({ reply: replies, author: AUTHOR_COLUMNS })
      .from(replies)
      .innerJoin(students, eq(replies.studentId, students.id))
      .where(inArray(replies.postId, ids))
      .orderBy(desc(replies.isAccepted), desc(replies.createdAt)),
    db
      .select({ postId: reactions.postId, total: sql<number>`count(*)::int` })
      .from(reactions)
      .where(and(inArray(reactions.postId, ids), eq(reactions.kind, "like")))
      .groupBy(reactions.postId),
    db
      .select({ postId: reactions.postId, total: sql<number>`count(*)::int` })
      .from(reactions)
      .where(and(inArray(reactions.postId, ids), eq(reactions.kind, "save")))
      .groupBy(reactions.postId),
    viewerId
      ? db
          .select({ postId: reactions.postId, kind: reactions.kind })
          .from(reactions)
          .where(and(inArray(reactions.postId, ids), eq(reactions.studentId, viewerId)))
      : Promise.resolve([] as { postId: string; kind: string }[]),
  ]);

  const repliesByPost = new Map<string, FeedReply[]>();
  for (const row of replyRows) {
    const list = repliesByPost.get(row.reply.postId) ?? [];
    list.push({
      id: row.reply.id,
      body: row.reply.body,
      videoId: viewerId ? row.reply.videoId : null,
      youtubeUrl: null,
      isAccepted: row.reply.isAccepted,
      createdAt: row.reply.createdAt,
      author: row.author,
    });
    repliesByPost.set(row.reply.postId, list);
  }

  const likeMap = new Map(likeRows.map((r) => [r.postId, r.total]));
  const saveMap = new Map(saveRows.map((r) => [r.postId, r.total]));
  const viewerSet = new Set(viewerRows.map((r) => `${r.postId}:${r.kind}`));

  return rows.map(({ post, author }) => {
    const postReplies = repliesByPost.get(post.id) ?? [];
    return {
      ...post,
      videoId: viewerId ? post.videoId : null,
      youtubeUrl: null,
      hasVideo: Boolean(post.videoId),
      author,
      likes: likeMap.get(post.id) ?? 0,
      saves: saveMap.get(post.id) ?? 0,
      replyCount: postReplies.length,
      likedByViewer: viewerSet.has(`${post.id}:like`),
      savedByViewer: viewerSet.has(`${post.id}:save`),
      replies: postReplies.slice(0, 4),
    };
  });
}

export async function getBoardStats() {
  const [studentRows, lessonRows, requestRows, solvedRows, replyRows, reactionRows] =
    await Promise.all([
      db.select({ total: sql<number>`count(*)::int` }).from(students).where(ne(students.role, "owner")),
      db.select({ total: sql<number>`count(*)::int` }).from(posts).where(eq(posts.kind, "lesson")),
      db.select({ total: sql<number>`count(*)::int` }).from(posts).where(eq(posts.kind, "request")),
      db.select({ total: sql<number>`count(*)::int` }).from(posts).where(eq(posts.status, "solved")),
      db.select({ total: sql<number>`count(*)::int` }).from(replies),
      db.select({ total: sql<number>`count(*)::int` }).from(reactions),
    ]);

  return {
    students: studentRows[0]?.total ?? 0,
    lessons: lessonRows[0]?.total ?? 0,
    requests: requestRows[0]?.total ?? 0,
    solved: solvedRows[0]?.total ?? 0,
    replies: replyRows[0]?.total ?? 0,
    reactions: reactionRows[0]?.total ?? 0,
  };
}

export async function getSubjectsInUse(): Promise<{ subject: string; total: number }[]> {
  const rows = await db
    .select({ subject: posts.subject, total: sql<number>`count(*)::int` })
    .from(posts)
    .groupBy(posts.subject)
    .orderBy(desc(sql`count(*)`));
  return rows;
}

export async function getTopStudents(limit = 10) {
  const rows = await getLeaderboard(limit);
  return rows.map((r) => ({ ...r, tone: "cobalt" }));
}

export async function getStudentByHandle(handle: string) {
  const rows = await db
    .select()
    .from(students)
    .where(eq(students.handle, slugifyHandle(handle)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getStudentById(id: string) {
  const rows = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getStudentByPhone(phone: string) {
  const rows = await db.select().from(students).where(eq(students.phone, phone)).limit(1);
  return rows[0] ?? null;
}

export async function getStudentByEmail(email: string) {
  const rows = await db
    .select()
    .from(students)
    .where(eq(students.email, email.trim().toLowerCase()))
    .limit(1);
  return rows[0] ?? null;
}

/** بيانات آمنة للواجهة — لا تحتوي على كلمة المرور أو هاشها. */
export function toPublicStudent(student: Student) {
  return {
    id: student.id,
    name: student.name,
    handle: student.handle,
    grade: student.grade,
    city: student.city,
    governorate: student.governorate,
    phone: student.phone,
    accountType: student.accountType,
    gender: student.gender,
    avatarKey: student.avatarKey,
    streakCount: student.streakCount,
    longestStreak: student.longestStreak,
    role: student.role,
    status: student.status,
    tone: student.tone,
    points: student.points,
    badges: student.badges,
    createdAt: student.createdAt,
  };
}

/* ============================================================
   الكتابة
   ============================================================ */

export async function createStudent(input: {
  name: string;
  handle?: string;
  grade: string;
  city?: string;
  governorate?: string;
  phone?: string;
  email?: string;
  accountType?: string;
  gender?: string;
  passwordHash?: string;
  tone?: string;
}) {
  const base = slugifyHandle(input.handle || input.name) || `student-${Date.now()}`;
  let handle = base;
  for (let i = 2; i < 40; i += 1) {
    const exists = await getStudentByHandle(handle);
    if (!exists) break;
    handle = `${base}-${i}`;
  }

  const row: Student = {
    id: newId("stu"),
    name: sanitizeText(input.name, 60),
    handle,
    grade: input.grade,
    city: input.city?.trim().slice(0, 40) ?? input.governorate?.trim().slice(0, 40) ?? null,
    phone: input.phone?.trim() || null,
    email: input.email?.trim().toLowerCase() || null,
    governorate: input.governorate?.trim().slice(0, 40) ?? input.city?.trim().slice(0, 40) ?? null,
    accountType: input.accountType ?? "student",
    gender: input.gender ?? "unspecified",
    passwordHash: input.passwordHash ?? null,
    role: "student",
    status: "active",
    bio: null,
    tone: input.tone ?? "cobalt",
    points: 0,
    streakCount: 0,
    longestStreak: 0,
    lastActiveDate: null,
    avatarKey: defaultAvatarKey(input.gender),
    badges: [],
    createdAt: new Date(),
  };

  await db.insert(students).values(row);
  await awardPoints(row.id, (await getPointsConfig()).signup, "signup");
  return row;
}

export async function createPost(input: {
  kind: PostKind;
  studentId: string;
  title: string;
  subject: string;
  body?: string;
  grade?: string;
  youtubeUrl?: string;
  tags?: string[];
}) {
  const videoId = input.youtubeUrl ? parseYouTubeId(input.youtubeUrl) : null;
  const row: Post = {
    id: newId("pst"),
    kind: input.kind,
    studentId: input.studentId,
    title: sanitizeText(input.title, 140),
    subject: sanitizeText(input.subject, 60),
    body: sanitizeText(input.body, 2000),
    grade: input.grade ?? null,
    youtubeUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : null,
    videoId,
    tags: (input.tags ?? []).map((tag) => sanitizeText(tag, 24)).filter(Boolean).slice(0, 6),
    status: "open",
    moderationStatus: "visible",
    views: 0,
    createdAt: new Date(),
  };

  await db.insert(posts).values(row);
  const cfg = await getPointsConfig();
  await awardPoints(input.studentId, input.kind === "lesson" ? cfg.lesson : cfg.request, input.kind);
  return row;
}

export async function createReply(input: {
  postId: string;
  studentId: string;
  body: string;
  youtubeUrl?: string;
}) {
  const videoId = input.youtubeUrl ? parseYouTubeId(input.youtubeUrl) : null;
  const row = {
    id: newId("rpl"),
    postId: input.postId,
    studentId: input.studentId,
    body: sanitizeText(input.body, 1200),
    youtubeUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : null,
    videoId,
    isAccepted: false,
    createdAt: new Date(),
  };

  await db.insert(replies).values(row);
  const postRows = await db.select({ owner: posts.studentId }).from(posts).where(eq(posts.id, input.postId)).limit(1);
  if (postRows[0] && postRows[0].owner !== input.studentId) {
    await awardPoints(input.studentId, (await getPointsConfig()).reply, "reply", { postId: input.postId });
  }
  return row;
}

export async function toggleReaction(input: {
  postId: string;
  studentId: string;
  kind: ReactionKind;
}) {
  // قفل صف المنشور يمنع سباق الإعجاب المتزامن وازدواج النقاط.
  const result = await db.transaction(async (tx) => {
    const postRows = await tx
      .select({ ownerId: posts.studentId })
      .from(posts)
      .where(eq(posts.id, input.postId))
      .limit(1)
      .for("update");
    const ownerId = postRows[0]?.ownerId;
    if (!ownerId) throw new Error("POST_NOT_FOUND");

    const existing = await tx
      .select({ id: reactions.id })
      .from(reactions)
      .where(
        and(
          eq(reactions.postId, input.postId),
          eq(reactions.studentId, input.studentId),
          eq(reactions.kind, input.kind),
        ),
      )
      .limit(1);

    if (existing[0]) {
      await tx.delete(reactions).where(eq(reactions.id, existing[0].id));
      return { active: false, ownerId };
    }

    await tx.insert(reactions).values({
      id: newId("rct"),
      postId: input.postId,
      studentId: input.studentId,
      kind: input.kind,
      createdAt: new Date(),
    });
    return { active: true, ownerId };
  });

  if (input.kind === "like" && result.ownerId !== input.studentId) {
    const cfg = await getPointsConfig();
    await awardPoints(
      result.ownerId,
      result.active ? cfg.like : -cfg.like,
      result.active ? "like" : "like_removed",
      { postId: input.postId },
    );
  }

  return { active: result.active };
}

export async function setPostStatus(postId: string, studentId: string, status: "open" | "solved") {
  const rows = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  const post = rows[0];
  if (!post || post.studentId !== studentId) return null;

  await db.update(posts).set({ status }).where(eq(posts.id, postId));
  return { ...post, status };
}

export async function acceptReply(replyId: string, studentId: string) {
  const replyRows = await db.select().from(replies).where(eq(replies.id, replyId)).limit(1);
  const reply = replyRows[0];
  if (!reply) return null;
  const postRows = await db.select().from(posts).where(eq(posts.id, reply.postId)).limit(1);
  if (!postRows[0] || postRows[0].studentId !== studentId) return null;

  await db.update(replies).set({ isAccepted: false }).where(eq(replies.postId, reply.postId));
  await db.update(replies).set({ isAccepted: true }).where(eq(replies.id, replyId));
  await db.update(posts).set({ status: "solved" }).where(eq(posts.id, reply.postId));
  if (!reply.isAccepted && reply.studentId !== studentId) {
    await awardPoints(reply.studentId, (await getPointsConfig()).accepted, "accepted", { replyId });
  }
  return replyId;
}

export async function registerView(postId: string) {
  await db.update(posts).set({ views: sql`${posts.views} + 1` }).where(eq(posts.id, postId));
}

/* ============================================================
   تهيئة خفيفة: لا توجد بيانات تجريبية. يضمن فقط وجود حساب المالك.
   ============================================================ */

export async function ensureSeed(): Promise<void> {
  await ensureOwnerAccount();
}
