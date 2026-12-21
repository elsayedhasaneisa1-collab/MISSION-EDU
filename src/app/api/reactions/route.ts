import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts, reactions } from "@/db/schema";
import { setPostStatus, toggleReaction } from "@/db/queries";
import { getSessionStudentId } from "@/lib/session";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited, securityErrorResponse } from "@/lib/api-security";
import { sanitizeText } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Body = { postId?: string; kind?: string; action?: string; status?: string };

async function countsFor(postId: string) {
  const rows = await db
    .select({ kind: reactions.kind, total: sql<number>`count(*)::int` })
    .from(reactions)
    .where(eq(reactions.postId, postId))
    .groupBy(reactions.kind);

  const map: Record<string, number> = { like: 0, save: 0 };
  for (const row of rows) map[row.kind] = row.total;
  return map;
}

export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;
  if (!rateLimit(clientKey(req, "reactions"), 60, 60_000)) {
    return NextResponse.json({ error: "محاولات كتيرة، استنى شوية" }, { status: 429 });
  }

  const studentId = await getSessionStudentId();
  if (!studentId) {
    return NextResponse.json({ error: "سجّل دخول الأول عشان تتفاعل" }, { status: 401 });
  }

  let payload: Body;
  try {
    payload = (await readJsonLimited(req)) as Body;
  } catch (error) {
    const securityError = securityErrorResponse(error);
    if (securityError) return securityError;
    return NextResponse.json({ error: "بيانات مش مفهومة" }, { status: 400 });
  }

  const postId = sanitizeText(payload.postId, 32);
  if (!postId) {
    return NextResponse.json({ error: "مفيش منشور محدد" }, { status: 400 });
  }

  if (payload.action === "status") {
    const next = payload.status === "solved" ? "solved" : "open";
    const updated = await setPostStatus(postId, studentId, next);
    if (!updated) {
      return NextResponse.json({ error: "ده مش منشورك" }, { status: 403 });
    }
    return NextResponse.json({ ok: true, status: next });
  }

  const postRows = await db
    .select({ id: posts.id, moderationStatus: posts.moderationStatus })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!postRows[0] || postRows[0].moderationStatus !== "visible") {
    return NextResponse.json({ error: "المنشور غير متاح" }, { status: 404 });
  }

  const kind = payload.kind === "save" ? "save" : "like";
  let result: { active: boolean };
  try {
    result = await toggleReaction({ postId, studentId, kind });
  } catch (error) {
    if (error instanceof Error && error.message === "POST_NOT_FOUND") {
      return NextResponse.json({ error: "المنشور غير متاح" }, { status: 404 });
    }
    throw error;
  }
  const counts = await countsFor(postId);

  return NextResponse.json({
    ok: true,
    active: result.active,
    likes: counts.like ?? 0,
    saves: counts.save ?? 0,
  });
}
