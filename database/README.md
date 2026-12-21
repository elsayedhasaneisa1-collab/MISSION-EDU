# قاعدة بيانات MISSION EDU

ملف البناء الكامل: `mission-edu.sql`

وللترقية بدون حذف بيانات: `add-missing.sql` — يضيف الجداول والأعمدة والفهارس والقيود الناقصة فقط، ويعبئ القيم NULL، ولا يحذف أي صف.

## ماذا يفعل الملف

1. يمسح جداول المنصة لو موجودة (**بياناتها هتتمسح**).
2. ينشئ الجداول بكل القيود (PK / FK / CHECK) والفهارس، مطابقة لـ `src/db/schema.ts`.
3. ينشئ حساب المالك (`elsayedhasaneisa1@gmail.com`) بكلمة مرور مخزنة كـ scrypt hash.

الملف آمن للتشغيل أكتر من مرة، وبيشتغل على أي PostgreSQL (بدون أوامر `psql` خاصة، فينفع يتلصق في SQL Editor بتاع الاستضافة).

## الترقية بدون حذف بيانات

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/add-missing.sql
```

## البناء من الصفر (يمسح بيانات المنصة)

## التشغيل

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/mission-edu.sql
```

## التحقق بعد التشغيل

```sql
select count(*) from students where role = 'owner';   -- لازم 1
select count(*) from information_schema.tables where table_schema = 'public';  -- لازم 6
```

## ملاحظة عن drizzle-kit

`npx drizzle-kit push` بيعرض سطرين `ALTER ... SET DEFAULT '{}'::text[]` دايماً، وهما نفس الـ default الحالي (تصرف معروف في مقارنة drizzle للمصفوفات)، فمفيش تغيير فعلي.
