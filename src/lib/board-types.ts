import type { Post, Student } from "@/db/schema";

/** الأنواع المشتركة بين السيرفر والعميل (type-only — مش بتدخل الباندل) */

export type FeedAuthor = Pick<
  Student,
  "id" | "name" | "handle" | "grade" | "city" | "tone" | "points" | "badges"
> &
  Partial<Pick<Student, "governorate" | "gender" | "phone" | "email" | "avatarKey" | "streakCount">>;

export type FeedReply = {
  id: string;
  body: string;
  videoId: string | null;
  youtubeUrl: string | null;
  isAccepted: boolean;
  createdAt: Date | string;
  author: FeedAuthor;
};

export type FeedPost = Post & {
  hasVideo?: boolean;
  author: FeedAuthor;
  likes: number;
  saves: number;
  replyCount: number;
  likedByViewer: boolean;
  savedByViewer: boolean;
  replies: FeedReply[];
};

export type BoardStats = {
  students: number;
  lessons: number;
  requests: number;
  solved: number;
  replies: number;
  reactions: number;
};

export type TopStudent = {
  id: string;
  name: string;
  handle: string;
  grade: string;
  tone: string;
  points: number;
  badges: string[];
  gender?: string | null;
  governorate?: string | null;
  avatarKey?: string | null;
  streakCount?: number;
};

export type SubjectCount = { subject: string; total: number };

export type PublicSocialLink = {
  id: string;
  platform: string;
  label: string;
  url: string;
  sortOrder: number;
  isActive: boolean;
};

export const GRADES: readonly string[] = ["أولى ثانوي", "تانية ثانوي", "تالتة ثانوي"];

export const SUBJECTS: readonly string[] = [
  "رياضة بحتة",
  "رياضة تطبيقية",
  "فيزياء",
  "كيمياء",
  "أحياء",
  "جيولوجيا",
  "لغة عربية",
  "إنجليزي",
  "لغة فرنسية",
  "تاريخ",
  "جغرافيا",
  "فلسفة ومنطق",
  "علم نفس",
  "إحصاء",
  "تربية وطنية",
];

export const TONES = ["cobalt", "vermilion", "lime", "tangerine", "ink"] as const;

export const TONE_CLASS: Record<string, string> = {
  cobalt: "bg-cobalt text-cream",
  vermilion: "bg-vermilion text-ink",
  lime: "bg-lime text-ink",
  tangerine: "bg-tangerine text-ink",
  ink: "bg-ink text-lime",
  cream: "bg-cream text-ink",
};
