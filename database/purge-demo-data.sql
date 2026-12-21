-- ============================================================
-- MISSION EDU — حذف كل البيانات التجريبية نهائياً
-- يحتفظ بحساب المالك فقط ويفرّغ الجداول التشغيلية.
-- التشغيل: psql "$DATABASE_URL" -f database/purge-demo-data.sql
-- ============================================================

BEGIN;

TRUNCATE TABLE reactions, replies, posts, sessions, social_links RESTART IDENTITY CASCADE;
DELETE FROM students WHERE role <> 'owner';

COMMIT;

-- تحسين الموارد بعد الحذف (خارج الـ transaction)
VACUUM (ANALYZE);
