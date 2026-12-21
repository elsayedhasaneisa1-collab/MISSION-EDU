-- ============================================================
-- MISSION EDU — تحديث آمن لقاعدة البيانات (بدون مسح أي بيانات)
-- ============================================================
-- ماذا يفعل هذا الملف؟
--   ✓ يضيف الجداول الناقصة فقط (CREATE TABLE IF NOT EXISTS)
--   ✓ يضيف الأعمدة الناقصة فقط (ADD COLUMN IF NOT EXISTS)
--   ✓ يحدّث القيود (مثل إضافة دور moderator) والفهارس الناقصة فقط
--   ✓ يملأ avatar_key للطلاب القدامى اللي قيمتهم NULL بدون لمس أي بيانات تانية
--   ✓ يضمن وجود حساب المالك (elsayedhasaneisa1@gmail.com) بدون مسح أي مستخدم
--   ✗ لا يحتوي على DROP TABLE أو TRUNCATE أو DELETE
--   ✓ آمن للتشغيل أكثر من مرة (Idempotent) ويشتغل في Supabase / Neon / pgAdmin / psql
-- ============================================================

BEGIN;

-- ---------- 1) إنشاء الجداول الأساسية لو مش موجودة ----------

CREATE TABLE IF NOT EXISTS students (
  id               varchar(32)  PRIMARY KEY,
  name             text         NOT NULL,
  handle           varchar(32)  NOT NULL,
  grade            text         NOT NULL,
  city             text,
  bio              text,
  tone             varchar(16)  NOT NULL DEFAULT 'cobalt',
  points           integer      NOT NULL DEFAULT 0,
  badges           text[]       NOT NULL DEFAULT '{}'::text[],
  created_at       timestamptz  NOT NULL DEFAULT now(),
  phone            text,
  email            text,
  governorate      text,
  account_type     varchar(16)  NOT NULL DEFAULT 'student',
  gender           varchar(12)  NOT NULL DEFAULT 'unspecified',
  password_hash    text,
  role             varchar(16)  NOT NULL DEFAULT 'student',
  status           varchar(16)  NOT NULL DEFAULT 'active',
  streak_count     integer      NOT NULL DEFAULT 0,
  longest_streak   integer      NOT NULL DEFAULT 0,
  last_active_date date,
  avatar_key       varchar(24)
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash  varchar(64)  PRIMARY KEY,
  student_id  varchar(32)  NOT NULL CONSTRAINT sessions_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  expires_at  timestamptz  NOT NULL,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS social_links (
  id          varchar(32)  PRIMARY KEY,
  platform    varchar(32)  NOT NULL,
  label       text         NOT NULL,
  url         text         NOT NULL,
  sort_order  integer      NOT NULL DEFAULT 0,
  is_active   boolean      NOT NULL DEFAULT true,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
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
  created_at         timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS replies (
  id           varchar(32)  PRIMARY KEY,
  post_id      varchar(32)  NOT NULL CONSTRAINT replies_post_id_posts_id_fk REFERENCES posts (id) ON DELETE CASCADE,
  student_id   varchar(32)  NOT NULL CONSTRAINT replies_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  body         text         NOT NULL,
  youtube_url  text,
  video_id     varchar(16),
  is_accepted  boolean      NOT NULL DEFAULT false,
  created_at   timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reactions (
  id          varchar(32)  PRIMARY KEY,
  post_id     varchar(32)  NOT NULL CONSTRAINT reactions_post_id_posts_id_fk REFERENCES posts (id) ON DELETE CASCADE,
  student_id  varchar(32)  NOT NULL CONSTRAINT reactions_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  kind        varchar(8)   NOT NULL,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS point_events (
  id          varchar(32)  PRIMARY KEY,
  student_id  varchar(32)  NOT NULL CONSTRAINT point_events_student_id_students_id_fk REFERENCES students (id) ON DELETE CASCADE,
  delta       integer      NOT NULL,
  reason      varchar(32)  NOT NULL,
  meta        text,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_logs (
  id           varchar(32)  PRIMARY KEY,
  actor_id     varchar(32)  NOT NULL,
  action       varchar(48)  NOT NULL,
  target_type  varchar(24)  NOT NULL,
  target_id    varchar(64)  NOT NULL,
  details      text,
  created_at   timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_settings (
  key         varchar(64)  PRIMARY KEY,
  value       jsonb        NOT NULL,
  updated_at  timestamptz  NOT NULL DEFAULT now()
);

-- ---------- 2) إضافة أي أعمدة ناقصة للجداول الموجودة ----------

ALTER TABLE students ADD COLUMN IF NOT EXISTS city             text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS bio              text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS tone             varchar(16) NOT NULL DEFAULT 'cobalt';
ALTER TABLE students ADD COLUMN IF NOT EXISTS points           integer     NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN IF NOT EXISTS badges           text[]      NOT NULL DEFAULT '{}'::text[];
ALTER TABLE students ADD COLUMN IF NOT EXISTS phone            text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS email            text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS governorate      text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS account_type     varchar(16) NOT NULL DEFAULT 'student';
ALTER TABLE students ADD COLUMN IF NOT EXISTS gender           varchar(12) NOT NULL DEFAULT 'unspecified';
ALTER TABLE students ADD COLUMN IF NOT EXISTS password_hash    text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS role             varchar(16) NOT NULL DEFAULT 'student';
ALTER TABLE students ADD COLUMN IF NOT EXISTS status           varchar(16) NOT NULL DEFAULT 'active';
ALTER TABLE students ADD COLUMN IF NOT EXISTS streak_count     integer     NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN IF NOT EXISTS longest_streak   integer     NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN IF NOT EXISTS last_active_date date;
ALTER TABLE students ADD COLUMN IF NOT EXISTS avatar_key       varchar(24);

ALTER TABLE posts ADD COLUMN IF NOT EXISTS grade             text;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS youtube_url       text;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS video_id          varchar(16);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS tags              text[]      NOT NULL DEFAULT '{}'::text[];
ALTER TABLE posts ADD COLUMN IF NOT EXISTS status            varchar(12) NOT NULL DEFAULT 'open';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS moderation_status varchar(16) NOT NULL DEFAULT 'visible';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS views             integer     NOT NULL DEFAULT 0;

ALTER TABLE replies ADD COLUMN IF NOT EXISTS youtube_url text;
ALTER TABLE replies ADD COLUMN IF NOT EXISTS video_id    varchar(16);
ALTER TABLE replies ADD COLUMN IF NOT EXISTS is_accepted boolean NOT NULL DEFAULT false;

-- ---------- 3) ملء القيم الافتراضية الناقصة بدون حذف أي بيانات ----------

UPDATE students SET points = 0 WHERE points < 0;
UPDATE students SET streak_count = 0 WHERE streak_count < 0;
UPDATE students SET longest_streak = GREATEST(longest_streak, streak_count, 0) WHERE longest_streak < 0 OR longest_streak < streak_count;
UPDATE students SET account_type = 'student' WHERE account_type NOT IN ('student', 'owner');
UPDATE students SET gender = 'unspecified' WHERE gender NOT IN ('male', 'female', 'unspecified');
UPDATE students SET role = 'student' WHERE role NOT IN ('student', 'moderator', 'owner');
UPDATE students SET status = 'active' WHERE status NOT IN ('active', 'suspended');
UPDATE students SET governorate = city WHERE governorate IS NULL AND city IS NOT NULL;
UPDATE students SET avatar_key = CASE WHEN gender = 'female' THEN 'girl-01' ELSE 'boy-01' END WHERE avatar_key IS NULL;

UPDATE posts SET moderation_status = 'visible' WHERE moderation_status IS NULL OR moderation_status NOT IN ('visible', 'hidden');
UPDATE posts SET status = 'open' WHERE status NOT IN ('open', 'solved');
UPDATE posts SET views = 0 WHERE views < 0;

-- ---------- 4) تحديث/إضافة قيود CHECK بأمان ----------

DO $$
BEGIN
  -- تحديث قيد role ليسمح بدور moderator (المشرف)
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_role_chk') THEN
    ALTER TABLE students DROP CONSTRAINT students_role_chk;
  END IF;
  ALTER TABLE students ADD CONSTRAINT students_role_chk CHECK (role IN ('student', 'moderator', 'owner'));

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_points_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_points_chk CHECK (points >= 0);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_streak_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_streak_chk CHECK (streak_count >= 0 AND longest_streak >= 0);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_account_type_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_account_type_chk CHECK (account_type IN ('student', 'owner'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_gender_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_gender_chk CHECK (gender IN ('male', 'female', 'unspecified'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_status_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_status_chk CHECK (status IN ('active', 'suspended'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_kind_chk') THEN
    ALTER TABLE posts ADD CONSTRAINT posts_kind_chk CHECK (kind IN ('lesson', 'request'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_status_chk') THEN
    ALTER TABLE posts ADD CONSTRAINT posts_status_chk CHECK (status IN ('open', 'solved'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_moderation_chk') THEN
    ALTER TABLE posts ADD CONSTRAINT posts_moderation_chk CHECK (moderation_status IN ('visible', 'hidden'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_views_chk') THEN
    ALTER TABLE posts ADD CONSTRAINT posts_views_chk CHECK (views >= 0);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reactions_kind_chk') THEN
    ALTER TABLE reactions ADD CONSTRAINT reactions_kind_chk CHECK (kind IN ('like', 'save'));
  END IF;
END
$$;

-- ---------- 5) الفهارس الناقصة (بدون أي تأثير على البيانات) ----------

CREATE UNIQUE INDEX IF NOT EXISTS students_handle_idx ON students (handle);
CREATE UNIQUE INDEX IF NOT EXISTS students_phone_idx  ON students (phone);
CREATE UNIQUE INDEX IF NOT EXISTS students_email_idx  ON students (email);
CREATE        INDEX IF NOT EXISTS students_points_idx ON students (points);

CREATE INDEX IF NOT EXISTS sessions_student_idx ON sessions (student_id);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx  ON sessions (expires_at);

CREATE UNIQUE INDEX IF NOT EXISTS social_links_platform_idx ON social_links (platform);
CREATE        INDEX IF NOT EXISTS social_links_active_idx   ON social_links (is_active, sort_order);

CREATE INDEX IF NOT EXISTS posts_kind_idx       ON posts (kind);
CREATE INDEX IF NOT EXISTS posts_subject_idx    ON posts (subject);
CREATE INDEX IF NOT EXISTS posts_created_idx    ON posts (created_at);
CREATE INDEX IF NOT EXISTS posts_student_idx    ON posts (student_id);
CREATE INDEX IF NOT EXISTS posts_moderation_idx ON posts (moderation_status, created_at);

CREATE INDEX IF NOT EXISTS replies_post_idx    ON replies (post_id);
CREATE INDEX IF NOT EXISTS replies_student_idx ON replies (student_id);

CREATE UNIQUE INDEX IF NOT EXISTS reactions_unique_idx ON reactions (post_id, student_id, kind);

CREATE INDEX IF NOT EXISTS point_events_student_idx ON point_events (student_id, created_at);
CREATE INDEX IF NOT EXISTS admin_logs_created_idx   ON admin_logs (created_at);

-- ---------- 6) ضمان وجود حساب المالك بدون مسح أو تغيير باقي الحسابات ----------
-- البريد: elsayedhasaneisa1@gmail.com (كلمة المرور مخزنة كـ scrypt hash فقط)

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM students WHERE email = 'elsayedhasaneisa1@gmail.com' OR handle = 'elsayedhasaneisa') THEN
    UPDATE students
    SET
      email = 'elsayedhasaneisa1@gmail.com',
      role = 'owner',
      account_type = 'owner',
      status = 'active',
      password_hash = COALESCE(password_hash, 'scrypt$7b43d9bf5b89c004483bab83ebe883fd$df79d6d0b7b5f80f5040de5ad16846314fb81a0f2f739b85586309f48d31f84be79bdaffb070e66bc4fedbdc1af9dd5395339ecfb8dc98d368fb000380a72e95'),
      avatar_key = COALESCE(avatar_key, 'boy-01'),
      badges = CASE WHEN 'مالك المنصة' = ANY(badges) THEN badges ELSE array_append(badges, 'مالك المنصة') END
    WHERE email = 'elsayedhasaneisa1@gmail.com' OR handle = 'elsayedhasaneisa';
  ELSE
    INSERT INTO students (
      id, name, handle, grade, city, phone, email, governorate,
      account_type, gender, password_hash, role, status, bio, tone,
      points, streak_count, longest_streak, avatar_key, badges, created_at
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
      0,
      0,
      'boy-01',
      ARRAY['مالك المنصة']::text[],
      now()
    )
    ON CONFLICT DO NOTHING;
  END IF;
END
$$;

COMMIT;

-- تحديث إحصاءات الجداول لأفضل أداء
ANALYZE;
