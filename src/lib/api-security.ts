import { NextResponse } from "next/server";

/**
 * حماية إضافية لطلبات تغيير البيانات:
 * نتحقق أن Origin (لو موجود) يوافق مضيف الطلب. الكوكيز SameSite=Lax أساس الحماية.
 */
export function assertSameOrigin(req: Request): NextResponse | null {
  const origin = req.headers.get("origin");
  if (!origin) return null;

  try {
    const originHost = new URL(origin).host;
    const forwardedHost = req.headers.get("x-forwarded-host");
    const host = forwardedHost?.split(",")[0]?.trim() || req.headers.get("host");
    if (host && originHost !== host) {
      return NextResponse.json({ error: "طلب غير مصرح به" }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: "Origin غير صالح" }, { status: 403 });
  }
  return null;
}

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/** Rate limit بسيط في الذاكرة؛ مناسب لحماية نماذج الدخول في نسخة واحدة. */
export function rateLimit(key: string, limit = 12, windowMs = 60_000): boolean {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export function clientKey(req: Request, scope: string): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  return `${scope}:${ip}`;
}
