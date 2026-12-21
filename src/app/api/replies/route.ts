import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { acceptReply, createReply } from "@/db/queries";
import { getPointsConfig } from "@/db/points";
import { getSessionStudentId, getCurrentStudent } from "@/lib/session";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited } from "@/lib/api-security";
import { parseYouTubeId } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Body = { postId?: string; body?: string; youtubeUrl?: string; replyId?: string; action?: string };

export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;
  if (!rateLimit(clientKey(req, "replies"), 30, 60_000)) {
    return NextResponse.json({ error: "محاولات كتيرة، استنى شوية" }, { status: 429 });
  }

  const studentId = await getSessionStudentId();
  if (!studentId) {
    return NextResponse.json({ error: "لازم تعمل حساب الأول عشان تتفاعل" }, { status: 401 });
  }

  let payload: Body;
  try {
    payload = (await readJsonLimited(req)) as Body;
  } catch {
    return NextResponse.json({ error: "بيانات مش مفهومة" }, { status: 400 });
  }

  if (payload.action === "accept") {
    if (!payload.replyId) {
      return NextResponse.json({ error: "مفيش رد محدد" }, { status: 400 });
    }
    const accepted = await acceptReply(payload.replyId, studentId);
    if (!accepted) {
      return NextResponse.json({ error: "مش مسموح لك تعمل كده" }, { status: 403 });
    }
    return NextResponse.json({ ok: true, replyId: accepted });
  }

  const body = (payload.body ?? "").trim();
  if (!payload.postId) {
    return NextResponse.json({ error: "مفيش منشور محدد" }, { status: 400 });
  }
  if (body.length < 3) {
    return NextResponse.json({ error: "اكتب رد مفيد (٣ حروف على الأقل)" }, { status: 400 });
  }
  const postRows = await db
    .select({ id: posts.id, studentId: posts.studentId, moderationStatus: posts.moderationStatus })
    .from(posts)
    .where(eq(posts.id, payload.postId))
    .limit(1);
  if (!postRows[0] || postRows[0].moderationStatus !== "visible") {
    return NextResponse.json({ error: "المنشور غير متاح للرد" }, { status: 404 });
  }
  if (payload.youtubeUrl && !parseYouTubeId(payload.youtubeUrl)) {
    return NextResponse.json({ error: "رابط اليوتيوب مش صحيح" }, { status: 400 });
  }

  const reply = await createReply({
    postId: payload.postId,
    studentId,
    body,
    youtubeUrl: payload.youtubeUrl,
  });

  const [me, cfg] = await Promise.all([getCurrentStudent(), getPointsConfig()]);
  const awardedPoints = postRows[0].studentId !== studentId ? cfg.reply : 0;
  return NextResponse.json(
    {
      ok: true,
      awardedPoints,
      currentPoints: me?.points ?? null,
      reply: {
        id: reply.id,
        body: reply.body,
        videoId: reply.videoId,
        youtubeUrl: null,
        isAccepted: reply.isAccepted,
        createdAt: reply.createdAt,
        author: me
          ? {
              id: me.id,
              name: me.name,
              handle: me.handle,
              grade: me.grade,
              city: me.city,
              governorate: me.governorate,
              gender: me.gender,
              avatarKey: me.avatarKey,
              tone: me.tone,
              points: me.points,
              badges: me.badges,
            }
          : null,
      },
    },
    { status: 201 },
  );
}
