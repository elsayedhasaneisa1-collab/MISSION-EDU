import { NextResponse } from "next/server";

export class PayloadTooLargeError extends Error {
  constructor() {
    super("payload too large");
    this.name = "PayloadTooLargeError";
  }
}

export class InvalidBodyError extends Error {
  constructor() {
    super("invalid body");
    this.name = "InvalidBodyError";
  }
}

/** يزيل محارف التحكم (بما فيها NUL) لأن PostgreSQL يرفضها ويكسر الاستعلام. */
export function stripControl(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

/** تنظيف معاملات الاستعلام قبل استخدامها في البحث أو الفلترة. */
export function cleanParam(value: string | null | undefined, max = 60): string {
  if (typeof value !== "string") return "";
  return stripControl(value).trim().slice(0, max);
}

/** يضمن أن الجسم كائن JSON عادي وليس null أو مصفوفة أو نصاً. */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const trustProxy = () => process.env.TRUST_PROXY === "true";

/**
 * فحص Origin لطلبات تغيير البيانات (حماية CSRF مع SameSite=Lax).
 * Headers الخاصة بالبروكسي لا تُؤخذ إلا إذا فعّلها المسؤول صراحةً.
 */
export function assertSameOrigin(req: Request): NextResponse | null {
  const origin = req.headers.get("origin");
  if (!origin) return null;

  try {
    const originHost = new URL(origin).host;
    const forwardedHost = trustProxy() ? req.headers.get("x-forwarded-host") : null;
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
const MAX_BUCKETS = 5000;

function touch(key: string, bucket: Bucket) {
  buckets.delete(key);
  buckets.set(key, bucket);
  while (buckets.size > MAX_BUCKETS) {
    const oldest = buckets.keys().next().value as string | undefined;
    if (!oldest) break;
    buckets.delete(oldest);
  }
}

/** Rate limit في الذاكرة لكل نسخة سيرفر، مع LRU محدود لمنع نمو الذاكرة. */
export function rateLimit(key: string, limit = 12, windowMs = 60_000): boolean {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    touch(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  touch(key, current);
  return true;
}

export function clientKey(req: Request, scope: string): string {
  // افتراضياً لا نثق بهيدر قابل للتزوير. فعل TRUST_PROXY=true فقط خلف بروكسي موثوق.
  const forwarded = trustProxy()
    ? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip")
    : null;
  return `${scope}:${forwarded || "direct"}`;
}

/**
 * يقرأ JSON بشكل متدرج ويتوقف فور تجاوز الحد بدل تحميل الجسم كله في الذاكرة.
 */
export async function readJsonLimited<T = unknown>(req: Request, maxBytes = 16_384): Promise<T> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) throw new PayloadTooLargeError();

  if (!req.body) throw new PayloadTooLargeError();
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new PayloadTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
  if (!isPlainObject(parsed)) throw new InvalidBodyError();
  return parsed as T;
}

/** استجابة موحّدة لأخطاء قراءة الجسم؛ 413 للحجم الزائد و400 لـ JSON التالف. */
export function securityErrorResponse(error: unknown): NextResponse | null {
  if (error instanceof PayloadTooLargeError) {
    return NextResponse.json({ error: "حجم الطلب أكبر من المسموح" }, { status: 413 });
  }
  if (error instanceof InvalidBodyError) {
    return NextResponse.json({ error: "بيانات الطلب يجب أن تكون كائن JSON صحيح" }, { status: 400 });
  }
  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: "صيغة JSON غير صحيحة" }, { status: 400 });
  }
  return null;
}
