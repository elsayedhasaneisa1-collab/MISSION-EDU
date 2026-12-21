import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { reactions } from "@/db/schema";
import { setPostStatus, toggleReaction } from "@/db/queries";
import { getSessionStudentId } from "@/lib/session";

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
  const studentId = await getSessionStudentId();
  if (!studentId) {
    return NextResponse.json({ error: "سجّل دخول الأول عشان تتفاعل" }, { status: 401 });
  }

  let payload: Body;
  try {
    payload = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "بيانات مش مفهومة" }, { status: 400 });
  }

  if (!payload.postId) {
    return NextResponse.json({ error: "مفيش منشور محدد" }, { status: 400 });
  }

  if (payload.action === "status") {
    const next = payload.status === "solved" ? "solved" : "open";
    const updated = await setPostStatus(payload.postId, studentId, next);
    if (!updated) {
      return NextResponse.json({ error: "ده مش منشورك" }, { status: 403 });
    }
    return NextResponse.json({ ok: true, status: next });
  }

  const kind = payload.kind === "save" ? "save" : "like";
  const result = await toggleReaction({ postId: payload.postId, studentId, kind });
  const counts = await countsFor(payload.postId);

  return NextResponse.json({
    ok: true,
    active: result.active,
    likes: counts.like ?? 0,
    saves: counts.save ?? 0,
  });
}
