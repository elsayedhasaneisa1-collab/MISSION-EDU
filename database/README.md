# قاعدة بيانات MISSION EDU — PostgreSQL

الملفات:

- `schema.sql`: إنشاء الجداول والفهارس والعلاقات كما هي في قاعدة التطوير.
- `owner.sql`: ترقية حساب سجل من الموقع إلى حساب مالك من قاعدة البيانات.

## الاستيراد عبر psql

```bash
createdb mission_edu
psql "postgresql://USER:PASSWORD@HOST:5432/mission_edu" -f database/schema.sql
```

ثم شغّل الموقع وافتح `/register` لإنشاء حساب المالك، وبعدها نفّذ:

```bash
psql "postgresql://USER:PASSWORD@HOST:5432/mission_edu" -f database/owner.sql
```

عدّل `YOUR_USERNAME` داخل `owner.sql` قبل التنفيذ.

## الجداول

- `students`: الحسابات، كلمة المرور المشفّرة، الدور (`student` / `owner`)، الحالة، المحافظة، الموبايل، النوع، النقاط.
- `sessions`: جلسات دخول آمنة بتوكن عشوائي وهاش SHA-256 وتاريخ انتهاء.
- `posts`: الشروحات وطلبات المساعدة وحالة المراجعة.
- `replies`: الردود والإجابات.
- `reactions`: الإعجابات والحفظ.

ملاحظة: التطبيق ينشئ الحسابات والجلسات عبر API، و`schema.sql` للاستيراد اليدوي أو مراجعة البنية فقط.
