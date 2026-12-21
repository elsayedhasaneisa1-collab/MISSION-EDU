import { and, desc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts, reactions, replies, students } from "@/db/schema";
import type { Post, PostKind, ReactionKind, Student } from "@/db/schema";
import { newId, parseYouTubeId, slugifyHandle } from "@/lib/utils";
import { ensureOwnerAccount } from "@/db/owner";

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
  governorate: students.governorate,
  gender: students.gender,
  phone: students.phone,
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
    const like = `%${q.trim()}%`;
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
      videoId: row.reply.videoId,
      youtubeUrl: row.reply.youtubeUrl,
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

export async function getTopStudents(limit = 6) {
  return db
    .select({
      id: students.id,
      name: students.name,
      handle: students.handle,
      grade: students.grade,
      tone: students.tone,
      points: students.points,
      badges: students.badges,
    })
    .from(students)
    .where(and(ne(students.role, "owner"), eq(students.status, "active")))
    .orderBy(desc(students.points))
    .limit(limit);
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
    badges: [],
    createdAt: new Date(),
  };

  await db.insert(students).values(row);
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
  await db
    .update(students)
    .set({ points: sql`${students.points} + 5` })
    .where(eq(students.id, input.studentId));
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
      await db
        .update(students)
        .set({ points: sql`${students.points} + 2` })
        .where(eq(students.id, ownerId));
    }
  }

  return { active: true };
}

export async function setPostStatus(postId: string, studentId: string, status: "open" | "solved") {
  const rows = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  const post = rows[0];
  if (!post || post.studentId !== studentId) return null;

  await db.update(posts).set({ status }).where(eq(posts.id, postId));
  if (status === "solved") {
    const accepted = await db
      .select({ studentId: replies.studentId })
      .from(replies)
      .where(and(eq(replies.postId, postId), eq(replies.isAccepted, true)))
      .limit(1);
    if (accepted[0]) {
      await db
        .update(students)
        .set({ points: sql`${students.points} + 15` })
        .where(eq(students.id, accepted[0].studentId));
    }
  }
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
  await db
    .update(students)
    .set({ points: sql`${students.points} + 20` })
    .where(eq(students.id, reply.studentId));
  return replyId;
}

export async function registerView(postId: string) {
  await db.update(posts).set({ views: sql`${posts.views} + 1` }).where(eq(posts.id, postId));
}

/* ============================================================
   بيانات تجريبية أولية (بتتزرع مرة واحدة لو القاعدة فاضية)
   ============================================================ */

const SEED_STUDENTS = [
  {
    id: "stu_elsayed",
    name: "السيد حسن",
    handle: "elsayed-hasan",
    grade: "تالتة ثانوي",
    city: "القاهرة",
    tone: "cobalt",
    points: 1240,
    badges: ["شارح معتمد", "مؤسس"],
    bio: "بشرح رياضة وبحب أي طالب يقف قدامه درس يلاقيني.",
  },
  {
    id: "stu_mariam",
    name: "مريم عبدالله",
    handle: "mariam-a",
    grade: "تالتة ثانوي",
    city: "المنصورة",
    tone: "lime",
    points: 860,
    badges: ["منقذ الأسبوع"],
    bio: "علمي علوم، بجمع ملخصات الأحياء.",
  },
  {
    id: "stu_youssef",
    name: "يوسف حمدي",
    handle: "youssef-h",
    grade: "تالتة ثانوي",
    city: "الإسكندرية",
    tone: "vermilion",
    points: 720,
    badges: ["شارح معتمد"],
    bio: "رياضة بحتة وتطبيقية.",
  },
  {
    id: "stu_salma",
    name: "سلمى فتحي",
    handle: "salma-f",
    grade: "تانية ثانوي",
    city: "طنطا",
    tone: "tangerine",
    points: 410,
    badges: [],
    bio: "أدبي، بحب التاريخ والفلسفة.",
  },
  {
    id: "stu_karim",
    name: "كريم الشربيني",
    handle: "karim-sh",
    grade: "أولى ثانوي",
    city: "الزقازيق",
    tone: "ink",
    points: 305,
    badges: ["متفاعل نشط"],
    bio: "لسه بادئ، وبستفيد من كل شرح.",
  },
];

type SeedPost = {
  id: string;
  kind: PostKind;
  studentId: string;
  title: string;
  subject: string;
  body: string;
  grade: string;
  videoId?: string;
  tags: string[];
  status: "open" | "solved";
  views: number;
  hoursAgo: number;
};

const SEED_POSTS: SeedPost[] = [
  {
    id: "pst_newton",
    kind: "lesson",
    studentId: "stu_youssef",
    title: "قانون نيوتن الثاني: اربط القوة بالكتلة والتسارع",
    subject: "فيزياء",
    body: "شرح للمفهوم F = ma لطلاب أولى ثانوي: حدّد محصلة القوى، اتفق على اتجاه المحاور، واكتب الوحدات قبل التعويض. الفيديو من منصة نفهم، وبعده جرّب تحل مثال من كتابك.",
    grade: "أولى ثانوي",
    videoId: "JRMgzxOffVw",
    tags: ["ميكانيكا", "مسائل", "قانون نيوتن"],
    status: "open",
    views: 1842,
    hoursAgo: 3,
  },
  {
    id: "pst_integral",
    kind: "lesson",
    studentId: "stu_elsayed",
    title: "التكامل بالتعويض: إمتى أختار المتغير الجديد؟",
    subject: "رياضة بحتة",
    body: "فيديو لطلاب تالتة ثانوي يشرح فكرة التكامل بالتعويض: اختار الجزء المناسب، بدّل المتغير، وبعدها ارجع للمتغير الأصلي. جرّب توقف الفيديو قبل الحل وتحل بنفسك.",
    grade: "تالتة ثانوي",
    videoId: "0_nfweZO4u8",
    tags: ["تفاضل وتكامل", "تطبيق", "ثانوية عامة"],
    status: "open",
    views: 2410,
    hoursAgo: 7,
  },
  {
    id: "pst_request_mole",
    kind: "request",
    studentId: "stu_salma",
    title: "مش فاهمة حساب المول والتركيز المولي",
    subject: "كيمياء",
    body: "بذاكر درس الحساب الكيميائي وبقف عند تحويل الجرامات لمولات، وكمان الفرق بين المولارية والمولالية. حد يقدر يشرحلي بمثالين بس؟",
    grade: "تانية ثانوي",
    tags: ["حساب كيميائي", "محتاج شرح"],
    status: "solved",
    views: 640,
    hoursAgo: 11,
  },
  {
    id: "pst_bio",
    kind: "lesson",
    studentId: "stu_mariam",
    title: "البناء الضوئي: من طاقة الضوء لتكوين الغذاء",
    subject: "أحياء",
    body: "شرح مرئي للتمثيل الضوئي لطلاب المرحلة الثانوية. ركّز على مدخلات العملية ونواتجها، وبعد الفيديو ارسم مخططاً صغيراً يوضح العلاقة بين الضوء وثاني أكسيد الكربون والماء.",
    grade: "تالتة ثانوي",
    videoId: "0OfHpM-fD_g",
    tags: ["نبات", "رسم توضيحي", "تمثيل ضوئي"],
    status: "open",
    views: 1320,
    hoursAgo: 20,
  },
  {
    id: "pst_request_grammar",
    kind: "request",
    studentId: "stu_karim",
    title: "فرق between الجملة الاسمية والوصفية في الإنجليزي؟",
    subject: "إنجليزي",
    body: "بحاول أحل قطعة وفيها relative clauses كتير، ومش عارف أفرق بين defining و non-defining، ولا امتى نحط فاصلة. حد يلخصهالي؟",
    grade: "أولى ثانوي",
    tags: ["قواعد", "writing"],
    status: "open",
    views: 402,
    hoursAgo: 26,
  },
  {
    id: "pst_history",
    kind: "lesson",
    studentId: "stu_salma",
    title: "مصر من الثورة العرابية للحرب العالمية الأولى",
    subject: "تاريخ",
    body: "رتّب الأحداث على خط زمني من 1881 إلى 1914، وركّز على العلاقة بين الحدث والنتيجة بدل حفظ أسماء متفرقة. الشرح موجّه لتالتة ثانوي — تاريخ مصر.",
    grade: "تالتة ثانوي",
    videoId: "MbxEc7jPues",
    tags: ["تاريخ مصر", "خط زمني", "ثانوية عامة"],
    status: "open",
    views: 980,
    hoursAgo: 33,
  },
  {
    id: "pst_request_geo",
    kind: "request",
    studentId: "stu_mariam",
    title: "حد يشرحلي الخرائط الجيولوجية وقراءة الكنتور؟",
    subject: "جيولوجيا",
    body: "الدرس واقف قدامي من أسبوع، وبحتاج حد يشرحه بطريقة عملية على رسمة، مش نظري.",
    grade: "تالتة ثانوي",
    tags: ["خرائط", "عملي"],
    status: "open",
    views: 355,
    hoursAgo: 41,
  },
  {
    id: "pst_arabic",
    kind: "lesson",
    studentId: "stu_elsayed",
    title: "البلاغة: فرّق بين التشبيه والاستعارة بأمثلة",
    subject: "لغة عربية",
    body: "مراجعة لأساسيات التشبيه والاستعارة لطلاب تالتة ثانوي. قبل ما تشوف الشرح، جرّب تحدد المشبّه والمشبّه به في مثال من النص المقرر.",
    grade: "تالتة ثانوي",
    videoId: "9OlOSFdojb0",
    tags: ["بلاغة", "تشبيه", "استعارة"],
    status: "solved",
    views: 1560,
    hoursAgo: 52,
  },
];

const SEED_REPLIES = [
  {
    postId: "pst_request_mole",
    studentId: "stu_youssef",
    body: "بصي، المول = الكتلة بالجرام ÷ الكتلة المولية. مثال: ١٨ جرام ماية = ١٨ ÷ ١٨ = ١ مول. المولارية بتبقى مول ÷ لتر محلول، فالمولالية بتستخدم كتلة المذيب بالكيلو.",
    isAccepted: true,
    hoursAgo: 10,
  },
  {
    postId: "pst_request_mole",
    studentId: "stu_mariam",
    body: "ده شرح تمهيدي لفكرة المول والمعادلة الكيميائية. خدي مثال من الفيديو وحوّليه لعدد مولات بإيدك.",
    videoId: "Q0bb0LYq1V0",
    isAccepted: false,
    hoursAgo: 9,
  },
  {
    postId: "pst_newton",
    studentId: "stu_karim",
    body: "أحسن شرح شفته للقانون ده، خصوصاً جزء اتجاه المحاور. شكراً جداً!",
    isAccepted: false,
    hoursAgo: 2,
  },
  {
    postId: "pst_request_grammar",
    studentId: "stu_salma",
    body: "الـ defining بتعرّف الاسم ومينفعش نشيلها، والـ non-defining معلومة زيادة بين فاصلتين. هبعتلك جدول صغير.",
    isAccepted: false,
    hoursAgo: 24,
  },
  {
    postId: "pst_integral",
    studentId: "stu_mariam",
    body: "ورقة الملخص دي أنقذتني قبل امتحان الشهر. يا ريت تعمل واحدة على التفاضل كمان.",
    isAccepted: false,
    hoursAgo: 5,
  },
  {
    postId: "pst_arabic",
    studentId: "stu_karim",
    body: "طريقة الثلاث خطوات دي هي اللي جابت معايا الدرجة الكاملة في النصوص.",
    isAccepted: false,
    hoursAgo: 40,
  },
];

export async function ensureSeed(): Promise<void> {
  await ensureOwnerAccount();
  // البيانات التجريبية اختيارية؛ قاعدة الإنتاج الخفيفة تبدأ بحساب المالك فقط.
  if (process.env.SEED_DEMO_DATA !== "true") return;

  const existing = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(students)
    .where(ne(students.role, "owner"));
  if ((existing[0]?.total ?? 0) > 0) return;

  await db.insert(students).values(SEED_STUDENTS);

  const now = Date.now();
  await db.insert(posts).values(
    SEED_POSTS.map((p) => ({
      id: p.id,
      kind: p.kind,
      studentId: p.studentId,
      title: p.title,
      subject: p.subject,
      body: p.body,
      grade: p.grade,
      youtubeUrl: p.videoId ? `https://www.youtube.com/watch?v=${p.videoId}` : null,
      videoId: p.videoId ?? null,
      tags: p.tags,
      status: p.status,
      views: p.views,
      createdAt: new Date(now - p.hoursAgo * 3_600_000),
    })),
  );

  await db.insert(replies).values(
    SEED_REPLIES.map((r) => ({
      id: newId("rpl"),
      postId: r.postId,
      studentId: r.studentId,
      body: r.body,
      youtubeUrl: "videoId" in r && r.videoId ? `https://www.youtube.com/watch?v=${r.videoId}` : null,
      videoId: "videoId" in r ? (r.videoId as string) : null,
      isAccepted: r.isAccepted,
      createdAt: new Date(now - r.hoursAgo * 3_600_000),
    })),
  );

  const likes: { postId: string; studentId: string; kind: ReactionKind }[] = [
    { postId: "pst_newton", studentId: "stu_mariam", kind: "like" },
    { postId: "pst_newton", studentId: "stu_salma", kind: "like" },
    { postId: "pst_newton", studentId: "stu_karim", kind: "like" },
    { postId: "pst_newton", studentId: "stu_elsayed", kind: "save" },
    { postId: "pst_integral", studentId: "stu_mariam", kind: "like" },
    { postId: "pst_integral", studentId: "stu_youssef", kind: "like" },
    { postId: "pst_integral", studentId: "stu_karim", kind: "like" },
    { postId: "pst_integral", studentId: "stu_salma", kind: "like" },
    { postId: "pst_integral", studentId: "stu_salma", kind: "save" },
    { postId: "pst_bio", studentId: "stu_karim", kind: "like" },
    { postId: "pst_bio", studentId: "stu_salma", kind: "like" },
    { postId: "pst_request_mole", studentId: "stu_elsayed", kind: "like" },
    { postId: "pst_request_grammar", studentId: "stu_salma", kind: "like" },
    { postId: "pst_history", studentId: "stu_mariam", kind: "like" },
    { postId: "pst_arabic", studentId: "stu_youssef", kind: "like" },
    { postId: "pst_arabic", studentId: "stu_mariam", kind: "save" },
    { postId: "pst_request_geo", studentId: "stu_elsayed", kind: "like" },
  ];

  await db.insert(reactions).values(
    likes.map((l) => ({
      id: newId("rct"),
      postId: l.postId,
      studentId: l.studentId,
      kind: l.kind,
      createdAt: new Date(),
    })),
  );
}
