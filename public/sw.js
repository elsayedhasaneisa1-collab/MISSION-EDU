/* MISSION EDU — Service Worker
 * - يخزّن لعبة أوفلاين والصور العامة فقط، ولا يخزّن API أو صفحات المستخدم.
 * - اللعبة صفحة مستقلة بالكامل فتشتغل من غير نت بعد أول زيارة.
 */
const VERSION = "mission-edu-v3";
const GAME_CACHE = `${VERSION}-game`;
const ASSET_CACHE = `${VERSION}-assets`;
const GAME_URL = "/offline-game.html";
const PRECACHE = [GAME_URL, "/brand/mission-edu-logo.png", "/icons/pwa-192.png"];
const OFFLINE_HTML = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لا يوجد اتصال</title></head><body style="font-family:Tahoma,Arial,sans-serif;background:#FAF6EE;color:#110E1F;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px"><div><h1>المنصة محتاجة نت</h1><p>اتصل بالإنترنت، أو العب كلمة السر أوفلاين.</p><p><a href="/offline-game.html" style="display:inline-block;padding:12px 20px;border:3px solid #110E1F;border-radius:999px;background:#C9FF3B;color:#110E1F;font-weight:800;text-decoration:none">افتح اللعبة</a></p></div></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(GAME_CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("mission-edu-") && key !== GAME_CACHE && key !== ASSET_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // لا كاش لبيانات المستخدم

  if (url.pathname === GAME_URL || PRECACHE.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((response) => {
        if (response.ok) caches.open(GAME_CACHE).then((cache) => cache.put(request, response.clone()));
        return response;
      })),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } })),
    );
    return;
  }

  // صور عامة فقط؛ مفيش HTML أو JSON أو بيانات حساب في الكاش.
  if (/^\/(brand|icons|avatars)\//.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(ASSET_CACHE);
          await cache.put(request, response.clone());
          await trimCache(ASSET_CACHE, 80);
        }
        return response;
      })(),
    );
  }
});
