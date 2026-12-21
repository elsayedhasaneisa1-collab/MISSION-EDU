import { NextResponse } from "next/server";
import { ensureSeed, getBoardStats, getFeed, getSubjectsInUse, getTopStudents, createPost } from "@/db/queries";
import { getPointsConfig } from "@/db/points";
import { getCurrentStudent, getSessionStudentId } from "@/lib/session";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited } from "@/lib/api-security";
import { parseYouTubeId } from "@/lib/utils";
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
  if (!rateLimit(clientKey(req, "posts-read"), 120, 60_000)) {
    return NextResponse.json({ error: "طلبات كتيرة، استنى لحظة" }, { status: 429 });
  }
  const url = new URL(req.url);
  const kindParam = url.searchParams.get("kind");
  const kind: PostKind | "all" =
    kindParam === "lesson" || kindParam === "request" ? kindParam : "all";
  const subject = url.searchParams.get("subject") ?? undefined;
  const grade = url.searchParams.get("grade") ?? undefined;
  const q = (url.searchParams.get("q") ?? "").slice(0, 80) || undefined;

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
  } catch {
    return NextResponse.json({ error: "بيانات مش مفهومة" }, { status: 400 });
  }

  const kind: PostKind = payload.kind === "request" ? "request" : "lesson";
  const title = (payload.title ?? "").trim();
  const subject = (payload.subject ?? "").trim();
  const body = (payload.body ?? "").trim();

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
    youtubeUrl: payload.youtubeUrl,
    tags: Array.isArray(payload.tags) ? payload.tags.filter(Boolean).slice(0, 6) : [],
  });

  const [updatedMe, cfg] = await Promise.all([getCurrentStudent(), getPointsConfig()]);
  const awardedPoints = kind === "lesson" ? cfg.lesson : cfg.request;
  return NextResponse.json(
    {
      ok: true,
      post: { ...post, youtubeUrl: null, hasVideo: Boolean(post.videoId) },
      awardedPoints,
      currentPoints: updatedMe?.points ?? null,
    },
    { status: 201 },
  );
}


