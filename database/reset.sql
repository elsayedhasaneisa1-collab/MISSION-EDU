-- ============================================================
-- MISSION EDU — Reset PostgreSQL database
-- تحذير: هذا الملف يمسح كل الجداول والبيانات ويعيد إنشاء البنية خفيفة.
-- التشغيل: psql "$DATABASE_URL" -f database/reset.sql
-- ============================================================

BEGIN;

DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

--
-- PostgreSQL database dump
--

\restrict SZf02IgrdgrOfyg7u4275REMaKDlzUMDyBfvOjSscFkiahZmTgG6NSehRuoS4m9

-- Dumped from database version 15.19 (Debian 15.19-0+deb12u1)
-- Dumped by pg_dump version 15.19 (Debian 15.19-0+deb12u1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS '';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: posts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posts (
    id character varying(32) NOT NULL,
    kind character varying(12) NOT NULL,
    student_id character varying(32) NOT NULL,
    title text NOT NULL,
    subject text NOT NULL,
    body text DEFAULT ''::text NOT NULL,
    grade text,
    youtube_url text,
    video_id character varying(16),
    tags text[] DEFAULT ARRAY[]::text[] NOT NULL,
    status character varying(12) DEFAULT 'open'::character varying NOT NULL,
    views integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    moderation_status character varying(16) DEFAULT 'visible'::character varying NOT NULL
);


--
-- Name: reactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reactions (
    id character varying(32) NOT NULL,
    post_id character varying(32) NOT NULL,
    student_id character varying(32) NOT NULL,
    kind character varying(8) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: replies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.replies (
    id character varying(32) NOT NULL,
    post_id character varying(32) NOT NULL,
    student_id character varying(32) NOT NULL,
    body text NOT NULL,
    youtube_url text,
    video_id character varying(16),
    is_accepted boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    token_hash character varying(64) NOT NULL,
    student_id character varying(32) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: social_links; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.social_links (
    id character varying(32) NOT NULL,
    platform character varying(32) NOT NULL,
    label text NOT NULL,
    url text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: students; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.students (
    id character varying(32) NOT NULL,
    name text NOT NULL,
    handle character varying(32) NOT NULL,
    grade text NOT NULL,
    city text,
    bio text,
    tone character varying(16) DEFAULT 'cobalt'::character varying NOT NULL,
    points integer DEFAULT 0 NOT NULL,
    badges text[] DEFAULT ARRAY[]::text[] NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    phone text,
    governorate text,
    account_type character varying(16) DEFAULT 'student'::character varying NOT NULL,
    password_hash text,
    role character varying(16) DEFAULT 'student'::character varying NOT NULL,
    status character varying(16) DEFAULT 'active'::character varying NOT NULL,
    gender character varying(12) DEFAULT 'unspecified'::character varying NOT NULL,
    email text
);


--
-- Name: posts posts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_pkey PRIMARY KEY (id);


--
-- Name: reactions reactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reactions
    ADD CONSTRAINT reactions_pkey PRIMARY KEY (id);


--
-- Name: replies replies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.replies
    ADD CONSTRAINT replies_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (token_hash);


--
-- Name: social_links social_links_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.social_links
    ADD CONSTRAINT social_links_pkey PRIMARY KEY (id);


--
-- Name: students students_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);


--
-- Name: posts_created_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_created_idx ON public.posts USING btree (created_at);


--
-- Name: posts_kind_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_kind_idx ON public.posts USING btree (kind);


--
-- Name: posts_moderation_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_moderation_idx ON public.posts USING btree (moderation_status, created_at);


--
-- Name: posts_student_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_student_idx ON public.posts USING btree (student_id);


--
-- Name: posts_subject_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_subject_idx ON public.posts USING btree (subject);


--
-- Name: reactions_unique_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX reactions_unique_idx ON public.reactions USING btree (post_id, student_id, kind);


--
-- Name: replies_post_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX replies_post_idx ON public.replies USING btree (post_id);


--
-- Name: replies_student_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX replies_student_idx ON public.replies USING btree (student_id);


--
-- Name: sessions_expiry_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_expiry_idx ON public.sessions USING btree (expires_at);


--
-- Name: sessions_student_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_student_idx ON public.sessions USING btree (student_id);


--
-- Name: social_links_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX social_links_active_idx ON public.social_links USING btree (is_active, sort_order);


--
-- Name: social_links_platform_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX social_links_platform_idx ON public.social_links USING btree (platform);


--
-- Name: students_email_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX students_email_idx ON public.students USING btree (email);


--
-- Name: students_handle_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX students_handle_idx ON public.students USING btree (handle);


--
-- Name: students_phone_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX students_phone_idx ON public.students USING btree (phone);


--
-- Name: students_points_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX students_points_idx ON public.students USING btree (points);


--
-- Name: posts posts_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: reactions reactions_post_id_posts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reactions
    ADD CONSTRAINT reactions_post_id_posts_id_fk FOREIGN KEY (post_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: reactions reactions_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reactions
    ADD CONSTRAINT reactions_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: replies replies_post_id_posts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.replies
    ADD CONSTRAINT replies_post_id_posts_id_fk FOREIGN KEY (post_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: replies replies_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.replies
    ADD CONSTRAINT replies_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: sessions sessions_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict SZf02IgrdgrOfyg7u4275REMaKDlzUMDyBfvOjSscFkiahZmTgG6NSehRuoS4m9


-- حساب المالك الافتراضي (كلمة المرور مخزنة كهاش scrypt وليست نصاً).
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
