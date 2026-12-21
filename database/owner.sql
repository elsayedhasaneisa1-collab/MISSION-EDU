-- ============================================================
-- MISSION EDU — ترقية حساب إلى مالك من قاعدة البيانات
-- ============================================================
-- 1) أنشئ حساباً عادياً من صفحة /register باليوزر وكلمة المرور المطلوبين.
-- 2) استبدل YOUR_USERNAME بالـ username الإنجليزي الذي سجلت به.
-- 3) نفّذ هذا الأمر في محرر SQL الخاص بقاعدة PostgreSQL.
-- كلمة المرور تبقى مخزّنة كهاش scrypt ولا تظهر في SQL.

UPDATE students
SET
  role = 'owner',
  account_type = 'owner',
  status = 'active',
  badges = ARRAY['مالك المنصة']
WHERE handle = 'YOUR_USERNAME';

-- تحقق من حساب المالك:
SELECT id, name, handle, phone, governorate, role, status, created_at
FROM students
WHERE role = 'owner';

-- لإيقاف حساب مخالف (من لوحة المالك يتم نفس الإجراء):
-- UPDATE students SET status = 'suspended' WHERE handle = 'USERNAME';

-- لإعادة تفعيله:
-- UPDATE students SET status = 'active' WHERE handle = 'USERNAME';
