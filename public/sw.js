/* MISSION EDU — Service Worker v2
 * - يسمح بتثبيت التطبيق (PWA).
 * - يخزّن صفحة ولعبة الأوفلاين (offline.html) وأيقونات التطبيق فقط (توفير الموارد).
 * - لا يخزّن أبداً أي بيانات API أو بيانات مستخدمين (أمان تام).
 * - عند انقطاع النت يفتح لعبة «سبرنت المذاكرة» فوراً بدون أي أخطاء.
 */
const CACHE_NAME = "mission-edu-offline-v2";
const PRECACHE_URLS = [
  "/offline.html",
  "/brand/mission-edu-logo.png",
  "/icons/pwa-192.png",
  "/icons/pwa-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // ممنوع تماماً كاش أي API أو صفحة إدارة
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  if (PRECACHE_URLS.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request)),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match("/offline.html");
        if (cached) return cached;
        return new Response(
          '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><body style="font-family:sans-serif;background:#FAF6EE;color:#110E1F;display:grid;place-items:center;min-height:100vh;text-align:center"><div><h1>مفيش اتصال بالإنترنت</h1><p>اتصل بالنت وجرّب تاني.</p></div></body></html>',
          { headers: { "Content-Type": "text/html; charset=utf-8" } },
        );
      }),
    );
  }
});
