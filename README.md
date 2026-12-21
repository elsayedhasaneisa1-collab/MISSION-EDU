# MISSION EDU

منصة تعليمية لطلاب الثانوية العامة في مصر: مسارات مذاكرة، شروحات يوتيوب محمية داخل المنصة، وطلبات مساعدة بين الطلاب.

## المتطلبات

- Node.js 22 (الملف `.nvmrc` يحدد الإصدار). الحد الأدنى لـ Next.js 16 هو Node 20.9.
- PostgreSQL 14 أو أحدث.

## متغيرات البيئة

| المتغير | مطلوب | الوصف |
| --- | --- | --- |
| `DATABASE_URL` | نعم | رابط PostgreSQL. لو الاستضافة بتطلب SSL أضف `?sslmode=require` للرابط. |
| `NEXT_PUBLIC_SITE_URL` | نعم في الإنتاج | الدومين الحقيقي (مثلاً `https://mission.example`) لروابط Open Graph وسايت ماب وmanifest. |
| `COOKIE_SECURE` | نعم في الإنتاج | `true` لو الموقع على HTTPS. لازم تكون `true` في الإنتاج. |
| `DB_POOL_MAX` | لا | أقصى عدد اتصالات بالداتابيز (افتراضي 8). |
| `OWNER_EMAIL` / `OWNER_PASSWORD` | لا | لإنشاء المالك تلقائياً لو مش موجود. الأفضل إنشاؤه من `database/reset.sql`. |

ملف `.env` **لا يُرفع** على GitHub. أضف المتغيرات من لوحة الاستضافة (Secrets/Environment Variables).

## التشغيل المحلي

```bash
npm ci
cp .env.example .env   # وعدّل القيم
npx drizzle-kit push --force   # ينشئ الجداول من schema
npm run dev
```

## البناء والتشغيل في الإنتاج

```bash
npm ci
npm run build
npm start            # يستمع على PORT (افتراضي 3000)
```

- `npm run build` **لا يحتاج** اتصال بالداتابيز، فممكن يتعمل على أي بيئة بناء.
- Health check: `GET /api/health` ويرجع `{"ok":true}` لو الداتابيز شغالة.

## إنشاء قاعدة بيانات نظيفة

```bash
psql "$DATABASE_URL" -f database/reset.sql    # يمسح كل شيء وينشئ البنية + حساب المالك
```

تحذير: `reset.sql` يمسح كل البيانات. لتنظيف البيانات فقط مع الاحتفاظ بالمالك استخدم `database/purge-demo-data.sql`.

## حساب المالك

- يُنشأ من `database/reset.sql` (كلمة المرور مخزنة كـ scrypt hash فقط).
- لوحة المالك على `/admin` محمية على الخادم، ولا يوجد لها رابط في الواجهة العامة.

## ملاحظات النشر

- **Rate limiting** في الذاكرة لكل نسخة سيرفر. لو الاستضافة بتشغّل أكتر من نسخة (serverless/scale-out) الحد يبقى لكل نسخة على حدة. ولو الاستضافة خلف proxy لازم تمرر `x-forwarded-for`.
- **PgBouncer / pooler:** الاتصال بسيط (بدون startup parameters مخصصة) فيشتغل مع الـ transaction pooling.
- CSP و HSTS و X-Frame-Options مضبوطة في `next.config.ts`.

## الاختبارات والتحقق

```bash
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```
