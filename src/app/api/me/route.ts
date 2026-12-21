import { NextResponse } from "next/server";
import { getCurrentStudent } from "@/lib/session";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited, securityErrorResponse } from "@/lib/api-security";
import { getLedger } from "@/db/points";
import { setAvatarKey, setPasswordHash } from "@/db/profile";
import { getStudentById } from "@/db/queries";
import { hashPassword, verifyPassword } from "@/lib/password";
import { isAvatarAllowed, levelInfo, unlockedAvatars } from "@/lib/gamification";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status, headers: NO_STORE });
}

/** بيانات حساب الطالب نفسه فقط */
export async function GET() {
  const me = await getCurrentStudent();
  if (!me) return fail("سجّل دخولك الأول", 401);
  const level = levelInfo(me.points);
  return NextResponse.json(
    {
      level,
      avatars: unlockedAvatars(level.level, me.gender).map((a) => a.key),
      ledger: await getLedger(me.id, 20),
    },
    { headers: NO_STORE },
  );
}

type Body = { action?: unknown; key?: unknown; currentPassword?: unknown; newPassword?: unknown };

export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;
  if (!rateLimit(clientKey(req, "me-update"), 15, 60_000)) return fail("محاولات كتيرة، استنى شوية", 429);

  const me = await getCurrentStudent();
  if (!me) return fail("سجّل دخولك الأول", 401);

  let body: Body;
  try {
    body = (await readJsonLimited<Body>(req)) ?? {};
  } catch (error) {
    const securityError = securityErrorResponse(error);
    if (securityError) return securityError;
    return fail("بيانات غير صحيحة");
  }

  const level = levelInfo(me.points).level;

  if (body.action === "avatar") {
    const key = typeof body.key === "string" ? body.key.slice(0, 24) : "";
    if (!isAvatarAllowed(key, me.gender, level)) return fail("الأفاتار ده مش متفتح ليك لسه");
    await setAvatarKey(me.id, key);
    return NextResponse.json({ ok: true, avatarKey: key }, { headers: NO_STORE });
  }

  if (body.action === "password") {
    const current = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const next = typeof body.newPassword === "string" ? body.newPassword : "";
    const stored = await getStudentById(me.id);
    if (!verifyPassword(current, stored?.passwordHash ?? null)) return fail("كلمة المرور الحالية غلط", 401);
    if (next.length < 8 || next.length > 128) return fail("كلمة المرور الجديدة لازم تكون بين 8 و 128 حرف");
    if (next === current) return fail("اختار كلمة مرور مختلفة عن القديمة");
    await setPasswordHash(me.id, hashPassword(next));
    return NextResponse.json({ ok: true, relogin: true }, { headers: NO_STORE });
  }

  return fail("إجراء غير مدعوم");
}
