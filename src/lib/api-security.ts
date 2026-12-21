import { NextResponse } from "next/server";

/**
 * حماية الطلبات:
 * - فحص Origin لطلبات تغيير البيانات (حماية CSRF مع SameSite=Lax).
 * - حد لمعدل الطلبات في الذاكرة لكل IP وكل نطاق.
 * - قراءة JSON بحد أقصى للحجم لمنع استهلاك الذاكرة والداتابيز.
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
const globalRate = globalThis as typeof globalThis & { __missionEduRateBuckets?: Map<string, Bucket> };
const MAX_BUCKETS = 5000;

function getBuckets(): Map<string, Bucket> {
  if (!globalRate.__missionEduRateBuckets) {
    globalRate.__missionEduRateBuckets = new Map<string, Bucket>();
  }
  return globalRate.__missionEduRateBuckets;
}

/** Rate limit مشترك عبر globalThis مع تنظيف دوري لمنع نمو الذاكرة. */
export function rateLimit(key: string, limit = 12, windowMs = 60_000): boolean {
  const buckets = getBuckets();
  const now = Date.now();
  if (buckets.size > MAX_BUCKETS) {
    for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
  }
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

/** يقرأ JSON بحد أقصى للحجم (افتراضياً 16KB). يرمي خطأ عند التجاوز. */
export async function readJsonLimited<T = unknown>(req: Request, maxBytes = 16_384): Promise<T> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) throw new Error("payload too large");
  const text = await req.text();
  if (new TextEncoder().encode(text).length > maxBytes) throw new Error("payload too large");
  return JSON.parse(text) as T;
}
