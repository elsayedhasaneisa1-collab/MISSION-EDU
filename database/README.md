# قاعدة بيانات MISSION EDU

يوجد ملفان SQL حسب حالتك:

## 1) `migrate.sql` — يضيف الناقص **بدون مسح أي بيانات** (المُوصى به لو عندك قاعدة شغّالة)

- لا يحتوي على `DROP TABLE` أو `TRUNCATE` أو `DELETE`.
- يضيف الجداول الناقصة (`sessions`، `social_links`، `point_events`، `admin_logs`، `app_settings`).
- يضيف الأعمدة الناقصة (`streak_count`، `longest_streak`، `last_active_date`، `avatar_key`، `email`، `gender`، `governorate`، `moderation_status`...).
- يحدّث قيد الأدوار ليسمح بدور `moderator`، ويضيف الفهارس الناقصة.
- يضمن وجود حساب المالك (`elsayedhasaneisa1@gmail.com`) بدون حذف أو تعديل باقي الحسابات.
- آمن للتشغيل أكثر من مرة، ويشتغل مباشرة في Supabase / Neon / pgAdmin / `psql`.

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrate.sql
```

## 2) `mission-edu.sql` — يمسح ويعيد الإنشاء من الصفر (لقاعدة جديدة وفاضية فقط)

- تحذير: يمسح جداول المنصة قبل إعادة بنائها.

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/mission-edu.sql
```

## التحقق بعد التشغيل

```sql
select count(*) from information_schema.tables where table_schema = 'public';  -- لازم 9
select email, role, status from students where role = 'owner';                 -- لازم يرجّع المالك
```
