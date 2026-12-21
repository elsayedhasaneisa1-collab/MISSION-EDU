/**
 * كاش مشترك على مستوى الـ Node process عبر globalThis.
 * مهم في Next.js App Router: كل route/page بيتعمل له bundle منفصل،
 * فالمتغيرات العادية (let cache) ما بتتشافش بين /api/admin و / و /board.
 * تخزين الكاش على globalThis بيضمن إن الإبطال (invalidate) يسمّع فوراً في كل الصفحات.
 */

type CacheEntry<T = unknown> = { at: number; value: T };

const globalStore = globalThis as typeof globalThis & {
  __missionEduCache?: Map<string, CacheEntry>;
};

function store(): Map<string, CacheEntry> {
  if (!globalStore.__missionEduCache) {
    globalStore.__missionEduCache = new Map<string, CacheEntry>();
  }
  return globalStore.__missionEduCache;
}

export function cacheGet<T>(key: string, ttlMs: number): T | undefined {
  const entry = store().get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.at >= ttlMs) {
    store().delete(key);
    return undefined;
  }
  return entry.value as T;
}

export function cacheSet<T>(key: string, value: T): T {
  store().set(key, { at: Date.now(), value });
  return value;
}

export function cacheDel(...keys: string[]): void {
  const s = store();
  for (const key of keys) s.delete(key);
}
