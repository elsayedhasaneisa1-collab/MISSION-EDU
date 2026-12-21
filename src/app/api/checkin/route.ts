import { NextResponse } from "next/server";
import { getCurrentStudent } from "@/lib/session";
import { assertSameOrigin, clientKey, rateLimit } from "@/lib/api-security";
import { dailyCheckIn } from "@/db/points";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/** تسجيل الدخول اليومي. النقاط بتتحسب مرة واحدة في اليوم (توقيت القاهرة) حتى لو الطلب اتكرر. */
export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;
  if (!rateLimit(clientKey(req, "checkin"), 30, 60_000)) {
    return NextResponse.json({ error: "محاولات كتيرة" }, { status: 429, headers: NO_STORE });
  }

  const me = await getCurrentStudent();
  if (!me) return NextResponse.json({ error: "سجّل دخولك الأول" }, { status: 401, headers: NO_STORE });

  const result = await dailyCheckIn(me.id);
  return NextResponse.json({ ok: true, ...result }, { headers: NO_STORE });
}
