"use client";

/** خطأ على مستوى الجذر (يشمل الـ layout). لا يعرض تفاصيل تقنية للمستخدم. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ fontFamily: "sans-serif", background: "#FAF6EE", color: "#110E1F", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, padding: 24, textAlign: "center" }}>
        <div>
          <h1 style={{ fontSize: 26 }}>حصلت مشكلة مؤقتة</h1>
          <p>جرّب تاني، ولو فضلت المشكلة ارجع بعد شوية.</p>
          <button type="button" onClick={reset} style={{ padding: "12px 20px", borderRadius: 999, border: "3px solid #110E1F", background: "#2447FF", color: "#FAF6EE", fontWeight: 800, cursor: "pointer" }}>
            جرّب تاني
          </button>
        </div>
      </body>
    </html>
  );
}
