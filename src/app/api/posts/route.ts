import { NextResponse } from "next/server";
import { ensureSeed, getBoardStats, getFeed, getSubjectsInUse, getTopStudents, createPost, getStudentById } from "@/db/queries";
import { getPointsConfig } from "@/db/points";
import { getSessionStudentId } from "@/lib/session";
import { assertSameOrigin, cleanParam, clientKey, rateLimit, readJsonLimited, securityErrorResponse } from "@/lib/api-security";
import { parseYouTubeId, sanitizeText } from "@/lib/utils";
import type { PostKind } from "@/db/schema";

export const dynamic = "force-dynamic";

const SUBJECTS = [
  "رياضة بحتة",
  "رياضة تطبيقية",
  "فيزياء",
  "كيمياء",
  "أحياء",
  "جيولوجيا",
  "لغة عربية",
  "إنجليزي",
  "لغة فرنسية",
  "تاريخ",
  "جغرافيا",
  "فلسفة ومنطق",
  "علم نفس",
  "إحصاء",
  "تربية وطنية",
];

export async function GET(req: Request) {
  const url = new URL(req.url);
  const kindParam = url.searchParams.get("kind");
  const kind: PostKind | "all" =
    kindParam === "lesson" || kindParam === "request" ? kindParam : "all";
  const subject = cleanParam(url.searchParams.get("subject"), 60) || undefined;
  const grade = cleanParam(url.searchParams.get("grade"), 40) || undefined;
  const q = cleanParam(url.searchParams.get("q"), 80) || undefined;

  await ensureSeed();

  const viewerId = await getSessionStudentId();
  const [items, stats, subjects, top] = await Promise.all([
    getFeed({ kind, subject, grade, q, viewerId, limit: 30 }),
    getBoardStats(),
    getSubjectsInUse(),
    getTopStudents(10),
  ]);

  return NextResponse.json({ items, stats, subjects, top });
}

type CreateBody = {
  kind?: string;
  title?: string;
  subject?: string;
  body?: string;
  grade?: string;
  youtubeUrl?: string;
  tags?: string[];
};

export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;
  if (!rateLimit(clientKey(req, "publish"), 12, 60_000)) {
    return NextResponse.json({ error: "محاولات نشر كتيرة، استنى دقيقة" }, { status: 429 });
  }

  const studentId = await getSessionStudentId();
  if (!studentId) {
    return NextResponse.json({ error: "لازم تعمل حساب الأول" }, { status: 401 });
  }

  let payload: CreateBody;
  try {
    payload = (await readJsonLimited(req)) as CreateBody;
  } catch (error) {
    const securityError = securityErrorResponse(error);
    if (securityError) return securityError;
    return NextResponse.json({ error: "بيانات مش مفهومة" }, { status: 400 });
  }

  const kind: PostKind = payload.kind === "request" ? "request" : "lesson";
  const title = sanitizeText(payload.title, 140);
  const subject = sanitizeText(payload.subject, 60);
  const body = sanitizeText(payload.body, 2000);

  if (title.length < 6) {
    return NextResponse.json({ error: "العنوان قصير.. اكتب عنوان واضح (٦ حروف على الأقل)" }, { status: 400 });
  }
  if (!SUBJECTS.includes(subject)) {
    return NextResponse.json({ error: "اختار مادة من القائمة" }, { status: 400 });
  }
  if (kind === "lesson") {
    if (!payload.youtubeUrl || !parseYouTubeId(payload.youtubeUrl)) {
      return NextResponse.json({ error: "حط رابط يوتيوب صحيح للشرح" }, { status: 400 });
    }
    if (body.length < 20) {
      return NextResponse.json({ error: "اكتب تفاصيل الشرح (٢٠ حرف على الأقل) عشان زمايلك يستفيدوا" }, { status: 400 });
    }
  } else if (body.length < 15) {
    return NextResponse.json({ error: "اشرح طلبك بتفاصيل أكتر (١٥ حرف على الأقل)" }, { status: 400 });
  }

  const post = await createPost({
    kind,
    studentId,
    title,
    subject,
    body,
    grade: payload.grade,
    youtubeUrl: typeof payload.youtubeUrl === "string" ? payload.youtubeUrl.slice(0, 300) : undefined,
    tags: Array.isArray(payload.tags) ? payload.tags.map((tag) => sanitizeText(tag, 24)).filter(Boolean).slice(0, 6) : [],
  });

  const [actor, cfg] = await Promise.all([getStudentById(studentId), getPointsConfig()]);
  const pointsAwarded = kind === "lesson" ? cfg.lesson : cfg.request;
  return NextResponse.json(
    {
      ok: true,
      post: { ...post, youtubeUrl: null },
      pointsAwarded,
      pointsBalance: actor?.points ?? null,
    },
    { status: 201 },
  );
}


