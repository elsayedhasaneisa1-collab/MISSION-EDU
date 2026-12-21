/* MISSION EDU — Service Worker
 * - يسمح بتثبيت التطبيق (PWA).
 * - لا يخزّن أي بيانات API أو بيانات مستخدمين (أمان + توفير موارد).
 * - عند انقطاع النت يعرض صفحة بسيطة بدل خطأ المتصفح.
 */
const OFFLINE_HTML = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لا يوجد اتصال</title></head><body style="font-family:sans-serif;background:#FAF6EE;color:#110E1F;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px"><div><h1>المنصة محتاجة نت</h1><p>اتصل بالإنترنت وجرّب تاني.</p></div></body></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () => new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
      ),
    );
  }
});
