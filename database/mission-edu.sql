-- ============================================================
-- MISSION EDU — إضافة الناقص بدون حذف أي بيانات
-- ============================================================
-- آمن للتشغيل أكثر من مرة (idempotent).
-- لا يحذف أي صف أو جدول. يستبدل قيد students_role_chk القديم فقط
-- ليشمل دور moderator، ولا يغيّر كلمة مرور أو نقاط أي حساب موجود.
-- التشغيل:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/add-missing.sql
-- أو الصق الملف كاملاً في SQL Editor الخاص بالاستضافة.
-- ============================================================

BEGIN;

-- ============================================================
-- 1) الجداول (لو موجودة لن تتأثر)
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  id varchar(32) PRIMARY KEY,
  name text NOT NULL,
  handle varchar(32) NOT NULL,
  grade text NOT NULL,
  city text,
  phone text,
  email text,
  governorate text,
  account_type varchar(16) NOT NULL DEFAULT 'student',
  gender varchar(12) NOT NULL DEFAULT 'unspecified',
  password_hash text,
  role varchar(16) NOT NULL DEFAULT 'student',
  status varchar(16) NOT NULL DEFAULT 'active',
  bio text,
  tone varchar(16) NOT NULL DEFAULT 'cobalt',
  points integer NOT NULL DEFAULT 0,
  badges text[] NOT NULL DEFAULT '{}'::text[],
  streak_count integer NOT NULL DEFAULT 0,
  longest_streak integer NOT NULL DEFAULT 0,
  last_active_date date,
  avatar_key varchar(24),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash varchar(64) PRIMARY KEY,
  student_id varchar(32) NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS social_links (
  id varchar(32) PRIMARY KEY,
  platform varchar(32) NOT NULL,
  label text NOT NULL,
  url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id varchar(32) PRIMARY KEY,
  kind varchar(12) NOT NULL,
  student_id varchar(32) NOT NULL,
  title text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL DEFAULT '',
  grade text,
  youtube_url text,
  video_id varchar(16),
  tags text[] NOT NULL DEFAULT '{}'::text[],
  status varchar(12) NOT NULL DEFAULT 'open',
  moderation_status varchar(16) NOT NULL DEFAULT 'visible',
  views integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS replies (
  id varchar(32) PRIMARY KEY,
  post_id varchar(32) NOT NULL,
  student_id varchar(32) NOT NULL,
  body text NOT NULL,
  youtube_url text,
  video_id varchar(16),
  is_accepted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reactions (
  id varchar(32) PRIMARY KEY,
  post_id varchar(32) NOT NULL,
  student_id varchar(32) NOT NULL,
  kind varchar(8) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS point_events (
  id varchar(32) PRIMARY KEY,
  student_id varchar(32) NOT NULL,
  delta integer NOT NULL,
  reason varchar(32) NOT NULL,
  meta text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_logs (
  id varchar(32) PRIMARY KEY,
  actor_id varchar(32) NOT NULL,
  action varchar(48) NOT NULL,
  target_type varchar(24) NOT NULL,
  target_id varchar(64) NOT NULL,
  details text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_settings (
  key varchar(64) PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- 2) الأعمدة الناقصة في الجداول القديمة
-- ============================================================
ALTER TABLE students ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS handle varchar(32);
ALTER TABLE students ADD COLUMN IF NOT EXISTS grade text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS governorate text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS account_type varchar(16) DEFAULT 'student';
ALTER TABLE students ADD COLUMN IF NOT EXISTS gender varchar(12) DEFAULT 'unspecified';
ALTER TABLE students ADD COLUMN IF NOT EXISTS password_hash text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS role varchar(16) DEFAULT 'student';
ALTER TABLE students ADD COLUMN IF NOT EXISTS status varchar(16) DEFAULT 'active';
ALTER TABLE students ADD COLUMN IF NOT EXISTS bio text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS tone varchar(16) DEFAULT 'cobalt';
ALTER TABLE students ADD COLUMN IF NOT EXISTS points integer DEFAULT 0;
ALTER TABLE students ADD COLUMN IF NOT EXISTS badges text[] DEFAULT '{}'::text[];
ALTER TABLE students ADD COLUMN IF NOT EXISTS streak_count integer DEFAULT 0;
ALTER TABLE students ADD COLUMN IF NOT EXISTS longest_streak integer DEFAULT 0;
ALTER TABLE students ADD COLUMN IF NOT EXISTS last_active_date date;
ALTER TABLE students ADD COLUMN IF NOT EXISTS avatar_key varchar(24);
ALTER TABLE students ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE sessions ADD COLUMN IF NOT EXISTS student_id varchar(32);
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS expires_at timestamptz DEFAULT (now() + interval '30 days');
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE social_links ADD COLUMN IF NOT EXISTS platform varchar(32) DEFAULT 'globe';
ALTER TABLE social_links ADD COLUMN IF NOT EXISTS label text;
ALTER TABLE social_links ADD COLUMN IF NOT EXISTS url text;
ALTER TABLE social_links ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;
ALTER TABLE social_links ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE social_links ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE posts ADD COLUMN IF NOT EXISTS kind varchar(12) DEFAULT 'request';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS student_id varchar(32);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS title text;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS subject text;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS body text DEFAULT '';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS grade text;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS youtube_url text;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS video_id varchar(16);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}'::text[];
ALTER TABLE posts ADD COLUMN IF NOT EXISTS status varchar(12) DEFAULT 'open';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS moderation_status varchar(16) DEFAULT 'visible';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS views integer DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE replies ADD COLUMN IF NOT EXISTS post_id varchar(32);
ALTER TABLE replies ADD COLUMN IF NOT EXISTS student_id varchar(32);
ALTER TABLE replies ADD COLUMN IF NOT EXISTS body text DEFAULT '';
ALTER TABLE replies ADD COLUMN IF NOT EXISTS youtube_url text;
ALTER TABLE replies ADD COLUMN IF NOT EXISTS video_id varchar(16);
ALTER TABLE replies ADD COLUMN IF NOT EXISTS is_accepted boolean DEFAULT false;
ALTER TABLE replies ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE reactions ADD COLUMN IF NOT EXISTS post_id varchar(32);
ALTER TABLE reactions ADD COLUMN IF NOT EXISTS student_id varchar(32);
ALTER TABLE reactions ADD COLUMN IF NOT EXISTS kind varchar(8) DEFAULT 'like';
ALTER TABLE reactions ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE point_events ADD COLUMN IF NOT EXISTS student_id varchar(32);
ALTER TABLE point_events ADD COLUMN IF NOT EXISTS delta integer DEFAULT 0;
ALTER TABLE point_events ADD COLUMN IF NOT EXISTS reason varchar(32) DEFAULT 'admin';
ALTER TABLE point_events ADD COLUMN IF NOT EXISTS meta text;
ALTER TABLE point_events ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE admin_logs ADD COLUMN IF NOT EXISTS actor_id varchar(32) DEFAULT 'system';
ALTER TABLE admin_logs ADD COLUMN IF NOT EXISTS action varchar(48) DEFAULT 'unknown';
ALTER TABLE admin_logs ADD COLUMN IF NOT EXISTS target_type varchar(24) DEFAULT 'system';
ALTER TABLE admin_logs ADD COLUMN IF NOT EXISTS target_id varchar(64) DEFAULT 'unknown';
ALTER TABLE admin_logs ADD COLUMN IF NOT EXISTS details text;
ALTER TABLE admin_logs ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS value jsonb DEFAULT '{}'::jsonb;
ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- ============================================================
-- 3) تعبئة القيم NULL فقط — بدون حذف أو تغيير بيانات صحيحة
-- ============================================================
UPDATE students SET name = 'طالب' WHERE name IS NULL OR btrim(name) = '';
UPDATE students SET handle = 'user_' || id WHERE handle IS NULL OR btrim(handle) = '';
UPDATE students SET grade = 'تالتة ثانوي' WHERE grade IS NULL OR btrim(grade) = '';
UPDATE students SET account_type = CASE WHEN role = 'owner' THEN 'owner' ELSE 'student' END WHERE account_type IS NULL OR btrim(account_type) = '';
UPDATE students SET gender = 'unspecified' WHERE gender IS NULL OR btrim(gender) = '';
UPDATE students SET role = 'student' WHERE role IS NULL OR btrim(role) = '';
UPDATE students SET status = 'active' WHERE status IS NULL OR btrim(status) = '';
UPDATE students SET tone = 'cobalt' WHERE tone IS NULL OR btrim(tone) = '';
UPDATE students SET points = 0 WHERE points IS NULL;
UPDATE students SET badges = '{}'::text[] WHERE badges IS NULL;
UPDATE students SET streak_count = 0 WHERE streak_count IS NULL;
UPDATE students SET longest_streak = 0 WHERE longest_streak IS NULL;
UPDATE students SET avatar_key = CASE WHEN gender = 'female' THEN 'girl-01' ELSE 'boy-01' END WHERE avatar_key IS NULL OR btrim(avatar_key) = '';
UPDATE students SET created_at = now() WHERE created_at IS NULL;

UPDATE social_links SET platform = 'globe' WHERE platform IS NULL OR btrim(platform) = '';
UPDATE social_links SET label = platform WHERE label IS NULL OR btrim(label) = '';
UPDATE social_links SET sort_order = 0 WHERE sort_order IS NULL;
UPDATE social_links SET is_active = true WHERE is_active IS NULL;
UPDATE social_links SET created_at = now() WHERE created_at IS NULL;

UPDATE posts SET kind = 'request' WHERE kind IS NULL OR btrim(kind) = '';
UPDATE posts SET title = 'منشور بدون عنوان' WHERE title IS NULL OR btrim(title) = '';
UPDATE posts SET subject = 'عام' WHERE subject IS NULL OR btrim(subject) = '';
UPDATE posts SET body = '' WHERE body IS NULL;
UPDATE posts SET tags = '{}'::text[] WHERE tags IS NULL;
UPDATE posts SET status = 'open' WHERE status IS NULL OR btrim(status) = '';
UPDATE posts SET moderation_status = 'visible' WHERE moderation_status IS NULL OR btrim(moderation_status) = '';
UPDATE posts SET views = 0 WHERE views IS NULL;
UPDATE posts SET created_at = now() WHERE created_at IS NULL;

UPDATE replies SET body = '' WHERE body IS NULL;
UPDATE replies SET is_accepted = false WHERE is_accepted IS NULL;
UPDATE replies SET created_at = now() WHERE created_at IS NULL;
UPDATE reactions SET kind = 'like' WHERE kind IS NULL OR btrim(kind) = '';
UPDATE reactions SET created_at = now() WHERE created_at IS NULL;
UPDATE point_events SET delta = 0 WHERE delta IS NULL;
UPDATE point_events SET reason = 'admin' WHERE reason IS NULL OR btrim(reason) = '';
UPDATE point_events SET created_at = now() WHERE created_at IS NULL;
UPDATE admin_logs SET actor_id = 'system' WHERE actor_id IS NULL OR btrim(actor_id) = '';
UPDATE admin_logs SET action = 'unknown' WHERE action IS NULL OR btrim(action) = '';
UPDATE admin_logs SET target_type = 'system' WHERE target_type IS NULL OR btrim(target_type) = '';
UPDATE admin_logs SET target_id = 'unknown' WHERE target_id IS NULL OR btrim(target_id) = '';
UPDATE admin_logs SET created_at = now() WHERE created_at IS NULL;
UPDATE app_settings SET value = '{}'::jsonb WHERE value IS NULL;
UPDATE app_settings SET updated_at = now() WHERE updated_at IS NULL;
UPDATE sessions SET expires_at = now() + interval '30 days' WHERE expires_at IS NULL;
UPDATE sessions SET created_at = now() WHERE created_at IS NULL;

-- defaults للأعمدة الحالية أيضاً
ALTER TABLE students ALTER COLUMN account_type SET DEFAULT 'student';
ALTER TABLE students ALTER COLUMN gender SET DEFAULT 'unspecified';
ALTER TABLE students ALTER COLUMN role SET DEFAULT 'student';
ALTER TABLE students ALTER COLUMN status SET DEFAULT 'active';
ALTER TABLE students ALTER COLUMN tone SET DEFAULT 'cobalt';
ALTER TABLE students ALTER COLUMN points SET DEFAULT 0;
ALTER TABLE students ALTER COLUMN badges SET DEFAULT '{}'::text[];
ALTER TABLE students ALTER COLUMN streak_count SET DEFAULT 0;
ALTER TABLE students ALTER COLUMN longest_streak SET DEFAULT 0;
ALTER TABLE students ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE posts ALTER COLUMN body SET DEFAULT '';
ALTER TABLE posts ALTER COLUMN tags SET DEFAULT '{}'::text[];
ALTER TABLE posts ALTER COLUMN status SET DEFAULT 'open';
ALTER TABLE posts ALTER COLUMN moderation_status SET DEFAULT 'visible';
ALTER TABLE posts ALTER COLUMN views SET DEFAULT 0;
ALTER TABLE posts ALTER COLUMN created_at SET DEFAULT now();

-- ============================================================
-- 4) المفاتيح الأجنبية (NOT VALID تحمي البيانات القديمة)
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'sessions_student_id_students_id_fk') THEN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'sessions_student_id_fkey') THEN
      ALTER TABLE sessions RENAME CONSTRAINT sessions_student_id_fkey TO sessions_student_id_students_id_fk;
    ELSE
      ALTER TABLE sessions ADD CONSTRAINT sessions_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE NOT VALID;
    END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_student_id_students_id_fk') THEN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_student_id_fkey') THEN
      ALTER TABLE posts RENAME CONSTRAINT posts_student_id_fkey TO posts_student_id_students_id_fk;
    ELSE
      ALTER TABLE posts ADD CONSTRAINT posts_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE NOT VALID;
    END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'replies_post_id_posts_id_fk') THEN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'replies_post_id_fkey') THEN
      ALTER TABLE replies RENAME CONSTRAINT replies_post_id_fkey TO replies_post_id_posts_id_fk;
    ELSE
      ALTER TABLE replies ADD CONSTRAINT replies_post_id_posts_id_fk FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE NOT VALID;
    END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'replies_student_id_students_id_fk') THEN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'replies_student_id_fkey') THEN
      ALTER TABLE replies RENAME CONSTRAINT replies_student_id_fkey TO replies_student_id_students_id_fk;
    ELSE
      ALTER TABLE replies ADD CONSTRAINT replies_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE NOT VALID;
    END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reactions_post_id_posts_id_fk') THEN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reactions_post_id_fkey') THEN
      ALTER TABLE reactions RENAME CONSTRAINT reactions_post_id_fkey TO reactions_post_id_posts_id_fk;
    ELSE
      ALTER TABLE reactions ADD CONSTRAINT reactions_post_id_posts_id_fk FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE NOT VALID;
    END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reactions_student_id_students_id_fk') THEN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reactions_student_id_fkey') THEN
      ALTER TABLE reactions RENAME CONSTRAINT reactions_student_id_fkey TO reactions_student_id_students_id_fk;
    ELSE
      ALTER TABLE reactions ADD CONSTRAINT reactions_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE NOT VALID;
    END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'point_events_student_id_students_id_fk') THEN
    ALTER TABLE point_events ADD CONSTRAINT point_events_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE NOT VALID;
  END IF;
END $$;

-- ============================================================
-- 5) قيود CHECK — الإضافة فقط، واستبدال قيد الدور القديم عند الحاجة
-- ============================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_role_chk')
     AND (SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'students_role_chk') NOT ILIKE '%moderator%' THEN
    ALTER TABLE students DROP CONSTRAINT students_role_chk;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_role_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_role_chk CHECK (role IN ('student', 'moderator', 'owner')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_points_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_points_chk CHECK (points >= 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_streak_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_streak_chk CHECK (streak_count >= 0 AND longest_streak >= 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_account_type_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_account_type_chk CHECK (account_type IN ('student', 'owner')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_gender_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_gender_chk CHECK (gender IN ('male', 'female', 'unspecified')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_status_chk') THEN
    ALTER TABLE students ADD CONSTRAINT students_status_chk CHECK (status IN ('active', 'suspended')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_kind_chk') THEN
    ALTER TABLE posts ADD CONSTRAINT posts_kind_chk CHECK (kind IN ('lesson', 'request')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_status_chk') THEN
    ALTER TABLE posts ADD CONSTRAINT posts_status_chk CHECK (status IN ('open', 'solved')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_moderation_chk') THEN
    ALTER TABLE posts ADD CONSTRAINT posts_moderation_chk CHECK (moderation_status IN ('visible', 'hidden')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_views_chk') THEN
    ALTER TABLE posts ADD CONSTRAINT posts_views_chk CHECK (views >= 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reactions_kind_chk') THEN
    ALTER TABLE reactions ADD CONSTRAINT reactions_kind_chk CHECK (kind IN ('like', 'save')) NOT VALID;
  END IF;
END $$;

-- ============================================================
-- 6) الفهارس
-- ============================================================
CREATE UNIQUE INDEX IF NOT EXISTS students_handle_idx ON students (handle);
CREATE UNIQUE INDEX IF NOT EXISTS students_phone_idx ON students (phone);
CREATE UNIQUE INDEX IF NOT EXISTS students_email_idx ON students (email);
CREATE INDEX IF NOT EXISTS students_points_idx ON students (points);
CREATE INDEX IF NOT EXISTS students_points_rank_idx ON students (points DESC, created_at ASC);
CREATE INDEX IF NOT EXISTS sessions_student_idx ON sessions (student_id);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions (expires_at);
CREATE UNIQUE INDEX IF NOT EXISTS social_links_platform_idx ON social_links (platform);
CREATE INDEX IF NOT EXISTS social_links_active_idx ON social_links (is_active, sort_order);
CREATE INDEX IF NOT EXISTS posts_kind_idx ON posts (kind);
CREATE INDEX IF NOT EXISTS posts_subject_idx ON posts (subject);
CREATE INDEX IF NOT EXISTS posts_created_idx ON posts (created_at);
CREATE INDEX IF NOT EXISTS posts_student_idx ON posts (student_id);
CREATE INDEX IF NOT EXISTS posts_moderation_idx ON posts (moderation_status, created_at);
CREATE INDEX IF NOT EXISTS replies_post_idx ON replies (post_id);
CREATE INDEX IF NOT EXISTS replies_student_idx ON replies (student_id);
CREATE UNIQUE INDEX IF NOT EXISTS reactions_unique_idx ON reactions (post_id, student_id, kind);
CREATE INDEX IF NOT EXISTS point_events_student_idx ON point_events (student_id, created_at);
CREATE INDEX IF NOT EXISTS admin_logs_created_idx ON admin_logs (created_at);

-- ============================================================
-- 7) الإعدادات الافتراضية — ON CONFLICT DO NOTHING فقط
-- ============================================================
INSERT INTO app_settings (key, value) VALUES
  ('points', '{"signup":20,"daily":5,"streakStep":1,"streakCap":30,"milestone7":30,"milestone30":150,"lesson":25,"request":10,"reply":5,"like":2,"accepted":25}'::jsonb),
  ('announcement', '{"text":"","active":false}'::jsonb),
  ('leaderboard_version', '0'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- ============================================================
-- 8) إنشاء المالك فقط إذا كان غير موجود — بدون تعديل حساب قائم
-- ============================================================
INSERT INTO students (
  id, name, handle, grade, city, phone, email, governorate,
  account_type, gender, password_hash, role, status, bio, tone,
  points, badges, streak_count, longest_streak, last_active_date, avatar_key, created_at
)
SELECT
  'owner_elsayed_001', 'EL-sayed Hasan', 'elsayedhasaneisa', 'إدارة', 'القاهرة', NULL,
  'elsayedhasaneisa1@gmail.com', 'القاهرة', 'owner', 'unspecified',
  'scrypt$7b43d9bf5b89c004483bab83ebe883fd$df79d6d0b7b5f80f5040de5ad16846314fb81a0f2f739b85586309f48d31f84be79bdaffb070e66bc4fedbdc1af9dd5395339ecfb8dc98d368fb000380a72e95', 'owner', 'active', 'حساب المالك الرئيسي', 'ink',
  0, ARRAY['مالك المنصة']::text[], 0, 0, NULL, 'boy-01', now()
WHERE NOT EXISTS (
  SELECT 1 FROM students
  WHERE handle = 'elsayedhasaneisa' OR email = 'elsayedhasaneisa1@gmail.com'
)
ON CONFLICT DO NOTHING;

COMMIT;
ANALYZE;
