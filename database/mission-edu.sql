-- ============================================================
-- MISSION EDU — ملف SQL واحد يبني قاعدة البيانات كاملة
-- ============================================================
-- ماذا يفعل:
--   1) يمسح جداول المنصة الحالية (لو موجودة) — بيانات الجداول دي هتتمسح.
--   2) ينشئ الجداول بالقيود (PK / FK / CHECK) والفهارس المطابقة لـ src/db/schema.ts.
--   3) ينشئ حساب المالك (البريد elsayedhasaneisa1@gmail.com) بكلمة مرور مخزنة كـ scrypt hash.
--
-- التشغيل (أي عميل PostgreSQL):
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/mission-edu.sql
--   أو الصق المحتوى في SQL Editor بتاع الاستضافة (Supabase / Neon / pgAdmin ...).
--
-- الملف آمن للتشغيل أكتر من مرة (idempotent).
-- ============================================================

BEGIN;

-- ---------- 1) مسح الجداول القديمة ----------
DROP TABLE IF EXISTS reactions, replies, posts, sessions, social_links, point_events, admin_logs, app_settings, students CASCADE;

-- ---------- 2) الجداول ----------

-- الطلاب والمالك
CREATE TABLE students (
  id              varchar(32)  PRIMARY KEY,
  name            text         NOT NULL,
  handle          varchar(32)  NOT NULL,
  grade           text         NOT NULL,
  city            text,
  bio             text,
  tone            varchar(16)  NOT NULL DEFAULT 'cobalt',
  points          integer      NOT NULL DEFAULT 0,
  badges          text[]       NOT NULL DEFAULT '{}'::text[],
  created_at      timestamptz  NOT NULL DEFAULT now(),
  phone           text,
  email           text,
  governorate     text,
  account_type    varchar(16)  NOT NULL DEFAULT 'student',
  gender          varchar(12)  NOT NULL DEFAULT 'unspecified',
  password_hash   text,
  role            varchar(16)  NOT NULL DEFAULT 'student',
  status          varchar(16)  NOT NULL DEFAULT 'active',
  streak_count    integer      NOT NULL DEFAULT 0,
  longest_streak  integer      NOT NULL DEFAULT 0,
  last_active_date date,
  avatar_key      varchar(24),
  CONSTRAINT students_points_chk       CHECK (points >= 0),
  CONSTRAINT students_streak_chk       CHECK (streak_count >= 0 AND longest_streak >= 0),
  CONSTRAINT students_account_type_chk CHECK (account_type IN ('student', 'owner')),
  CONSTRAINT students_gender_chk       CHECK (gender IN ('male', 'female', 'unspecified')),
  CONSTRAINT students_role_chk         CHECK (role IN ('student', 'moderator', 'owner')),
  CONSTRAINT students_status_chk       CHECK (status IN ('active', 'suspended'))
);

-- جلسات الدخول (التوكن نفسه مش متخزن، بيتخزن هاشه فقط)
CREATE TABLE sessions (
  token_hash  varchar(64)  PRIMARY KEY,
  student_id  varchar(32)  NOT NULL CONSTRAINT sessions_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  expires_at  timestamptz  NOT NULL,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

-- روابط السوشيال اللي بيضيفها المالك
CREATE TABLE social_links (
  id          varchar(32)  PRIMARY KEY,
  platform    varchar(32)  NOT NULL,
  label       text         NOT NULL,
  url         text         NOT NULL,
  sort_order  integer      NOT NULL DEFAULT 0,
  is_active   boolean      NOT NULL DEFAULT true,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

-- الشروحات وطلبات المساعدة
CREATE TABLE posts (
  id                 varchar(32)  PRIMARY KEY,
  kind               varchar(12)  NOT NULL,
  student_id         varchar(32)  NOT NULL CONSTRAINT posts_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  title              text         NOT NULL,
  subject            text         NOT NULL,
  body               text         NOT NULL DEFAULT '',
  grade              text,
  youtube_url        text,
  video_id           varchar(16),
  tags               text[]       NOT NULL DEFAULT '{}'::text[],
  status             varchar(12)  NOT NULL DEFAULT 'open',
  moderation_status  varchar(16)  NOT NULL DEFAULT 'visible',
  views              integer      NOT NULL DEFAULT 0,
  created_at         timestamptz  NOT NULL DEFAULT now(),
  CONSTRAINT posts_kind_chk       CHECK (kind IN ('lesson', 'request')),
  CONSTRAINT posts_status_chk     CHECK (status IN ('open', 'solved')),
  CONSTRAINT posts_moderation_chk CHECK (moderation_status IN ('visible', 'hidden')),
  CONSTRAINT posts_views_chk      CHECK (views >= 0)
);

-- الردود
CREATE TABLE replies (
  id           varchar(32)  PRIMARY KEY,
  post_id      varchar(32)  NOT NULL CONSTRAINT replies_post_id_posts_id_fk REFERENCES posts (id) ON DELETE CASCADE,
  student_id   varchar(32)  NOT NULL CONSTRAINT replies_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  body         text         NOT NULL,
  youtube_url  text,
  video_id     varchar(16),
  is_accepted  boolean      NOT NULL DEFAULT false,
  created_at   timestamptz  NOT NULL DEFAULT now()
);

-- الإعجاب والحفظ
CREATE TABLE reactions (
  id          varchar(32)  PRIMARY KEY,
  post_id     varchar(32)  NOT NULL CONSTRAINT reactions_post_id_posts_id_fk REFERENCES posts (id) ON DELETE CASCADE,
  student_id  varchar(32)  NOT NULL CONSTRAINT reactions_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  kind        varchar(8)   NOT NULL,
  created_at  timestamptz  NOT NULL DEFAULT now(),
  CONSTRAINT reactions_kind_chk CHECK (kind IN ('like', 'save'))
);

-- سجل النقاط
CREATE TABLE point_events (
  id          varchar(32)  PRIMARY KEY,
  student_id  varchar(32)  NOT NULL CONSTRAINT point_events_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  delta       integer      NOT NULL,
  reason      varchar(32)  NOT NULL,
  meta        text,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

-- سجل تحركات الإدارة
CREATE TABLE admin_logs (
  id           varchar(32)  PRIMARY KEY,
  actor_id     varchar(32)  NOT NULL,
  action       varchar(48)  NOT NULL,
  target_type  varchar(24)  NOT NULL,
  target_id    varchar(64)  NOT NULL,
  details      text,
  created_at   timestamptz  NOT NULL DEFAULT now()
);

-- إعدادات المنصة (نقاط، إعلان...)
CREATE TABLE app_settings (
  key         varchar(64)  PRIMARY KEY,
  value       jsonb        NOT NULL,
  updated_at  timestamptz  NOT NULL DEFAULT now()
);

-- ---------- 3) الفهارس ----------

-- فريدة: اليوزر والموبايل والإيميل (الإيميل والموبايل NULL مسموح يتكرر)
CREATE UNIQUE INDEX students_handle_idx ON students (handle);
CREATE UNIQUE INDEX students_phone_idx  ON students (phone);
CREATE UNIQUE INDEX students_email_idx  ON students (email);
CREATE        INDEX students_points_idx ON students (points);

CREATE INDEX sessions_student_idx ON sessions (student_id);
CREATE INDEX sessions_expiry_idx  ON sessions (expires_at);

CREATE UNIQUE INDEX social_links_platform_idx ON social_links (platform);
CREATE        INDEX social_links_active_idx   ON social_links (is_active, sort_order);

CREATE INDEX posts_kind_idx       ON posts (kind);
CREATE INDEX posts_subject_idx    ON posts (subject);
CREATE INDEX posts_created_idx    ON posts (created_at);
CREATE INDEX posts_student_idx    ON posts (student_id);
CREATE INDEX posts_moderation_idx ON posts (moderation_status, created_at);

CREATE INDEX replies_post_idx    ON replies (post_id);
CREATE INDEX replies_student_idx ON replies (student_id);

CREATE UNIQUE INDEX reactions_unique_idx ON reactions (post_id, student_id, kind);

CREATE INDEX point_events_student_idx ON point_events (student_id, created_at);
CREATE INDEX point_events_created_idx ON point_events (created_at);
CREATE INDEX admin_logs_created_idx   ON admin_logs (created_at);

-- ---------- 4) حساب المالك ----------
-- البريد: elsayedhasaneisa1@gmail.com — كلمة المرور مش مكتوبة هنا (مخزنة كـ scrypt hash فقط)
INSERT INTO public.students (
  id, name, handle, grade, city, phone, email, governorate,
  account_type, gender, password_hash, role, status, bio, tone, points, badges, created_at
) VALUES (
  'owner_elsayed_001',
  'EL-sayed Hasan',
  'elsayedhasaneisa',
  'إدارة',
  'القاهرة',
  NULL,
  'elsayedhasaneisa1@gmail.com',
  'القاهرة',
  'owner',
  'unspecified',
  'scrypt$7b43d9bf5b89c004483bab83ebe883fd$df79d6d0b7b5f80f5040de5ad16846314fb81a0f2f739b85586309f48d31f84be79bdaffb070e66bc4fedbdc1af9dd5395339ecfb8dc98d368fb000380a72e95',
  'owner',
  'active',
  'حساب المالك الرئيسي',
  'ink',
  0,
  ARRAY['مالك المنصة']::text[],
  now()
)
ON CONFLICT (handle) DO UPDATE
SET
  email = EXCLUDED.email,
  password_hash = EXCLUDED.password_hash,
  role = 'owner',
  account_type = 'owner',
  status = 'active',
  badges = ARRAY['مالك المنصة']::text[];

COMMIT;

-- تحديث إحصاءات المخطط لأفضل أداء (خارج الـ transaction)
ANALYZE;
