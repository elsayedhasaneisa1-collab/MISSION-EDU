import { and, desc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts, reactions, replies, students } from "@/db/schema";
import type { Post, PostKind, ReactionKind, Student } from "@/db/schema";
import { newId, parseYouTubeId, slugifyHandle } from "@/lib/utils";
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
  if (subject && subject !== "الكل") conditions.push(eq(posts.subject, subject));
  if (grade && grade !== "الكل") conditions.push(eq(posts.grade, grade));
  if (q && q.trim().length > 1) {
    const escaped = q.trim().replace(/[\\%_]/g, "\\$&");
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

type BoardStatsResult = {
  students: number;
  lessons: number;
  requests: number;
  solved: number;
  replies: number;
  reactions: number;
};

const BOARD_CACHE_TTL_MS = 20_000;
let boardStatsCache: { at: number; value: BoardStatsResult } | null = null;
let subjectsCache: { at: number; value: { subject: string; total: number }[] } | null = null;

export function invalidateBoardCaches(): void {
  boardStatsCache = null;
  subjectsCache = null;
}

/** استعلام واحد مجمّع مع كاش 20 ثانية لتوفير موارد PostgreSQL بنسبة ~95%. */
export async function getBoardStats(): Promise<BoardStatsResult> {
  if (boardStatsCache && Date.now() - boardStatsCache.at < BOARD_CACHE_TTL_MS) {
    return boardStatsCache.value;
  }

  const res = await db.execute<{
    students: number;
    lessons: number;
    requests: number;
    solved: number;
    replies: number;
    reactions: number;
  }>(sql`
    SELECT
      (SELECT count(*)::int FROM students WHERE role <> 'owner' AND status = 'active') AS students,
      (SELECT count(*)::int FROM posts WHERE kind = 'lesson' AND moderation_status = 'visible') AS lessons,
      (SELECT count(*)::int FROM posts WHERE kind = 'request' AND moderation_status = 'visible') AS requests,
      (SELECT count(*)::int FROM posts WHERE status = 'solved' AND moderation_status = 'visible') AS solved,
      (SELECT count(*)::int FROM replies) AS replies,
      (SELECT count(*)::int FROM reactions) AS reactions
  `);

  const row = res.rows[0];
  const value: BoardStatsResult = {
    students: Number(row?.students ?? 0),
    lessons: Number(row?.lessons ?? 0),
    requests: Number(row?.requests ?? 0),
    solved: Number(row?.solved ?? 0),
    replies: Number(row?.replies ?? 0),
    reactions: Number(row?.reactions ?? 0),
  };
  boardStatsCache = { at: Date.now(), value };
  return value;
}

export async function getSubjectsInUse(): Promise<{ subject: string; total: number }[]> {
  if (subjectsCache && Date.now() - subjectsCache.at < BOARD_CACHE_TTL_MS) {
    return subjectsCache.value;
  }
  const rows = await db
    .select({ subject: posts.subject, total: sql<number>`count(*)::int` })
    .from(posts)
    .where(eq(posts.moderationStatus, "visible"))
    .groupBy(posts.subject)
    .orderBy(desc(sql`count(*)`));
  subjectsCache = { at: Date.now(), value: rows };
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
    name: input.name.trim().slice(0, 60),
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
  invalidateBoardCaches();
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
    title: input.title.trim().slice(0, 140),
    subject: input.subject.trim().slice(0, 60),
    body: (input.body ?? "").trim().slice(0, 2000),
    grade: input.grade ?? null,
    youtubeUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : null,
    videoId,
    tags: (input.tags ?? []).slice(0, 6),
    status: "open",
    moderationStatus: "visible",
    views: 0,
    createdAt: new Date(),
  };

  await db.insert(posts).values(row);
  const cfg = await getPointsConfig();
  await awardPoints(input.studentId, input.kind === "lesson" ? cfg.lesson : cfg.request, input.kind);
  invalidateBoardCaches();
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
    body: input.body.trim().slice(0, 1200),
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
  invalidateBoardCaches();
  return row;
}

export async function toggleReaction(input: {
  postId: string;
  studentId: string;
  kind: ReactionKind;
}) {
  const existing = await db
    .select()
    .from(reactions)
    .where(
      and(
        eq(reactions.postId, input.postId),
        eq(reactions.studentId, input.studentId),
        eq(reactions.kind, input.kind),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    await db.delete(reactions).where(eq(reactions.id, existing[0].id));
    if (input.kind === "like") {
      const owner = await db.select({ owner: posts.studentId }).from(posts).where(eq(posts.id, input.postId)).limit(1);
      const ownerId = owner[0]?.owner;
      if (ownerId && ownerId !== input.studentId) {
        await awardPoints(ownerId, -(await getPointsConfig()).like, "like_removed", { postId: input.postId });
      }
    }
    invalidateBoardCaches();
    return { active: false };
  }

  await db.insert(reactions).values({
    id: newId("rct"),
    postId: input.postId,
    studentId: input.studentId,
    kind: input.kind,
    createdAt: new Date(),
  });

  if (input.kind === "like") {
    const postRows = await db.select({ studentId: posts.studentId }).from(posts).where(eq(posts.id, input.postId)).limit(1);
    const ownerId = postRows[0]?.studentId;
    if (ownerId && ownerId !== input.studentId) {
      await awardPoints(ownerId, (await getPointsConfig()).like, "like", { postId: input.postId });
    }
  }

  invalidateBoardCaches();
  return { active: true };
}

export async function setPostStatus(postId: string, studentId: string, status: "open" | "solved") {
  const rows = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  const post = rows[0];
  if (!post || post.studentId !== studentId) return null;

  await db.update(posts).set({ status }).where(eq(posts.id, postId));
  invalidateBoardCaches();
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
  invalidateBoardCaches();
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
