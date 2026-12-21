import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/session";
import { assertSameOrigin, clientKey, rateLimit, readJsonLimited, securityErrorResponse } from "@/lib/api-security";
import { deleteSocialLink, toggleSocialLink, upsertSocialLink } from "@/db/social";
import { logAdmin } from "@/db/points";
import { sanitizeText } from "@/lib/utils";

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

  const action = sanitizeText(body.action, 20);
  const linkId = sanitizeText(body.id, 32);

  try {
    if (action === "toggle" && linkId) {
      const ok = await toggleSocialLink(linkId, body.isActive ?? true);
      if (ok) await logAdmin(owner.id, "toggleSocial", "social", linkId, String(body.isActive ?? ""));
      return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "الرابط غير موجود" }, { status: 404 });
    }
    if (action === "delete" && linkId) {
      const ok = await deleteSocialLink(linkId);
      if (ok) await logAdmin(owner.id, "deleteSocial", "social", linkId);
      return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "الرابط غير موجود" }, { status: 404 });
    }
    if (action === "upsert") {
      const platform = sanitizeText(body.platform, 32);
      const url = sanitizeText(body.url, 500);
      if (!platform || !url) {
        return NextResponse.json({ error: "اختار المنصة واكتب الرابط" }, { status: 400 });
      }
      const link = await upsertSocialLink({
        id: linkId || undefined,
        platform,
        label: sanitizeText(body.label, 60) || undefined,
        url,
        isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      });
      await logAdmin(owner.id, "upsertSocial", "social", link.id, link.url);
      return NextResponse.json({ ok: true, link });
    }
    return NextResponse.json({ error: "إجراء غير مدعوم" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "فشل حفظ الرابط" }, { status: 400 });
  }
}
