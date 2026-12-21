import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  jsonb,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * نموذج بيانات منصة MISSION EDU
 * -------------------------------------------------
 * students  : حساب كل طالب
 * posts     : المنشور (kind = lesson "شرح فيديو" | request "طلب مساعدة")
 * replies   : ردود/إجابات الطلاب على المنشور (ممكن تحمل رابط فيديو كمان)
 * reactions : إعجاب (like) أو حفظ (save) من طالب على منشور
 */

export const students = pgTable(
  "students",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    name: text("name").notNull(),
    handle: varchar("handle", { length: 32 }).notNull(),
    grade: text("grade").notNull(),
    city: text("city"),
    phone: text("phone"),
    email: text("email"),
    governorate: text("governorate"),
    accountType: varchar("account_type", { length: 16 }).notNull().default("student"),
    gender: varchar("gender", { length: 12 }).notNull().default("unspecified"),
    passwordHash: text("password_hash"),
    role: varchar("role", { length: 16 }).notNull().default("student"),
    status: varchar("status", { length: 16 }).notNull().default("active"),
    bio: text("bio"),
    tone: varchar("tone", { length: 16 }).notNull().default("cobalt"),
    points: integer("points").notNull().default(0),
    badges: text("badges").array().notNull().default(sql`'{}'::text[]`),
    streakCount: integer("streak_count").notNull().default(0),
    longestStreak: integer("longest_streak").notNull().default(0),
    lastActiveDate: date("last_active_date", { mode: "string" }),
    avatarKey: varchar("avatar_key", { length: 24 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("students_points_chk", sql`${t.points} >= 0`),
    check("students_streak_chk", sql`${t.streakCount} >= 0 AND ${t.longestStreak} >= 0`),
    check("students_account_type_chk", sql`${t.accountType} IN ('student', 'owner')`),
    check("students_gender_chk", sql`${t.gender} IN ('male', 'female', 'unspecified')`),
    check("students_role_chk", sql`${t.role} IN ('student', 'moderator', 'owner')`),
    check("students_status_chk", sql`${t.status} IN ('active', 'suspended')`),
    uniqueIndex("students_handle_idx").on(t.handle),
    uniqueIndex("students_phone_idx").on(t.phone),
    uniqueIndex("students_email_idx").on(t.email),
    index("students_points_idx").on(t.points),
    index("students_points_rank_idx").on(t.points, t.createdAt),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    studentId: varchar("student_id", { length: 32 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_student_idx").on(t.studentId), index("sessions_expiry_idx").on(t.expiresAt)],
);

export const socialLinks = pgTable(
  "social_links",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    platform: varchar("platform", { length: 32 }).notNull(),
    label: text("label").notNull(),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("social_links_platform_idx").on(t.platform),
    index("social_links_active_idx").on(t.isActive, t.sortOrder),
  ],
);

export const posts = pgTable(
  "posts",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    kind: varchar("kind", { length: 12 }).notNull(),
    studentId: varchar("student_id", { length: 32 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    subject: text("subject").notNull(),
    body: text("body").notNull().default(""),
    grade: text("grade"),
    youtubeUrl: text("youtube_url"),
    videoId: varchar("video_id", { length: 16 }),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    status: varchar("status", { length: 12 }).notNull().default("open"),
    moderationStatus: varchar("moderation_status", { length: 16 }).notNull().default("visible"),
    views: integer("views").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("posts_kind_idx").on(t.kind),
    index("posts_subject_idx").on(t.subject),
    index("posts_created_idx").on(t.createdAt),
    index("posts_student_idx").on(t.studentId),
    index("posts_moderation_idx").on(t.moderationStatus, t.createdAt),
    check("posts_kind_chk", sql`${t.kind} IN ('lesson', 'request')`),
    check("posts_status_chk", sql`${t.status} IN ('open', 'solved')`),
    check("posts_moderation_chk", sql`${t.moderationStatus} IN ('visible', 'hidden')`),
    check("posts_views_chk", sql`${t.views} >= 0`),
  ],
);

export const replies = pgTable(
  "replies",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    postId: varchar("post_id", { length: 32 })
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    studentId: varchar("student_id", { length: 32 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    youtubeUrl: text("youtube_url"),
    videoId: varchar("video_id", { length: 16 }),
    isAccepted: boolean("is_accepted").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("replies_post_idx").on(t.postId), index("replies_student_idx").on(t.studentId)],
);

export const reactions = pgTable(
  "reactions",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    postId: varchar("post_id", { length: 32 })
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    studentId: varchar("student_id", { length: 32 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 8 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("reactions_unique_idx").on(t.postId, t.studentId, t.kind),
    check("reactions_kind_chk", sql`${t.kind} IN ('like', 'save')`),
  ],
);

/** سجل كل حركة نقاط (شفافية + منع التلاعب) */
export const pointEvents = pgTable(
  "point_events",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    studentId: varchar("student_id", { length: 32 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    delta: integer("delta").notNull(),
    reason: varchar("reason", { length: 32 }).notNull(),
    meta: text("meta"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("point_events_student_idx").on(t.studentId, t.createdAt)],
);

/** سجل تحركات المالك/الإدارة */
export const adminLogs = pgTable(
  "admin_logs",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    actorId: varchar("actor_id", { length: 32 }).notNull(),
    action: varchar("action", { length: 48 }).notNull(),
    targetType: varchar("target_type", { length: 24 }).notNull(),
    targetId: varchar("target_id", { length: 64 }).notNull(),
    details: text("details"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("admin_logs_created_idx").on(t.createdAt)],
);

/** إعدادات المنصة: نقاط، إعلانات... */
export const appSettings = pgTable("app_settings", {
  key: varchar("key", { length: 64 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Student = typeof students.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Reply = typeof replies.$inferSelect;
export type Reaction = typeof reactions.$inferSelect;
export type PostKind = "lesson" | "request";
export type ReactionKind = "like" | "save";
