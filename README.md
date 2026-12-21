# MISSION EDU

منصة تعليمية لطلاب الثانوية العامة: مسارات مذاكرة قصيرة، شروحات يوتيوب، وطلبات مساعدة من الطلاب لبعضهم.

## المتطلبات

- Node.js 20+
- PostgreSQL
- متغيرات البيئة الموجودة في `.env.example`

## التشغيل المحلي

```bash
npm install
cp .env.example .env
# عدّل DATABASE_URL ومتغيرات حساب المالك في .env محلياً
npx drizzle-kit push --force
npm run dev
```

## حساب المالك

- حساب المالك يُنشأ في جدول `students` من الخادم عند أول طلب، باستخدام `OWNER_USERNAME` و`OWNER_PASSWORD`.
- كلمة المرور تُخزّن كـ scrypt hash فقط، ولا تُرسل للمتصفح.
- لا يوجد رابط إلى لوحة المالك في واجهة الطلاب. كل من الصفحة وAPI الإدارة يتحققان من role المالك على الخادم.
- ضع بيانات المالك في Secret Manager الخاص بالاستضافة. لا ترفع `.env` إلى GitHub.
- لتفعيل Secure Cookie خلف HTTPS، اضبط `COOKIE_SECURE=true`.

## حساب الطالب

يحتوي التسجيل على الاسم، رقم موبايل مصري، المحافظة، النوع، الصف، اليوزر وكلمة المرور. الرقم واليوزر فريدان؛ كلمة المرور لا تقل عن 8 أحرف، والتحقق والتشفير يتمان على الخادم.

## الاختبارات والبناء

```bash
npm run lint
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
```
