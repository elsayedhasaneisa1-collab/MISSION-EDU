import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/session";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited, securityErrorResponse } from "@/lib/api-security";
import { deleteSocialLink, toggleSocialLink, upsertSocialLink } from "@/db/social";
import { logAdmin } from "@/db/points";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;

  const owner = await requireOwner();
  if (!owner) return NextResponse.json({ error: "هذه الصفحة للمالك فقط" }, { status: 403 });
  if (!rateLimit(clientKey(req, "admin-social"), 30, 60_000)) {
    return NextResponse.json({ error: "محاولات كتيرة، استنى دقيقة" }, { status: 429 });
  }

  let body: { action?: string; id?: string; platform?: string; label?: string; url?: string; isActive?: boolean };
  try {
    body = await readJsonLimited(req);
  } catch (error) {
    const securityError = securityErrorResponse(error);
    if (securityError) return securityError;
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }

  try {
    if (body.action === "toggle" && body.id) {
      const ok = await toggleSocialLink(body.id, body.isActive ?? true);
      if (ok) await logAdmin(owner.id, "toggleSocial", "social", body.id, String(body.isActive ?? ""));
      return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "الرابط غير موجود" }, { status: 404 });
    }
    if (body.action === "delete" && body.id) {
      const ok = await deleteSocialLink(body.id);
      if (ok) await logAdmin(owner.id, "deleteSocial", "social", body.id);
      return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "الرابط غير موجود" }, { status: 404 });
    }
    if (body.action === "upsert") {
      if (!body.platform || !body.url?.trim()) {
        return NextResponse.json({ error: "اختار المنصة واكتب الرابط" }, { status: 400 });
      }
      const link = await upsertSocialLink({
        id: body.id,
        platform: body.platform,
        label: body.label,
        url: body.url,
        isActive: body.isActive,
      });
      await logAdmin(owner.id, "upsertSocial", "social", link.id, link.url);
      return NextResponse.json({ ok: true, link });
    }
    return NextResponse.json({ error: "إجراء غير مدعوم" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "فشل حفظ الرابط" }, { status: 400 });
  }
}
