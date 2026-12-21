import type { Announcement } from "@/db/points";
import type { PointsConfig } from "@/lib/gamification";

export type AdminUser = {
  id: string;
  name: string;
  handle: string;
  phone: string | null;
  email: string | null;
  governorate: string | null;
  gender: string;
  grade: string;
  accountType: string;
  role: string;
  status: string;
  points: number;
  streakCount: number;
  longestStreak: number;
  avatarKey: string | null;
  createdAt: string;
};

export type AdminPost = {
  id: string;
  title: string;
  body: string;
  kind: string;
  subject: string;
  status: string;
  moderationStatus: string;
  createdAt: string;
  authorName: string;
  authorHandle: string;
};

export type AdminReply = {
  id: string;
  postId: string;
  postTitle: string;
  body: string;
  isAccepted: boolean;
  createdAt: string;
  authorName: string;
  authorHandle: string;
};

export type AdminSocialLink = {
  id: string;
  platform: string;
  label: string;
  url: string;
  sortOrder: number;
  isActive: boolean;
};

export type AdminLog = {
  id: string;
  actorHandle: string | null;
  action: string;
  targetType: string;
  targetId: string;
  details: string | null;
  createdAt: string;
};

export type AdminOverview = {
  stats: {
    students: number;
    posts: number;
    requests: number;
    replies: number;
    hidden: number;
  };
  users: AdminUser[];
  posts: AdminPost[];
  replies: AdminReply[];
  socials: AdminSocialLink[];
  points: PointsConfig;
  announcement: Announcement;
  logs: AdminLog[];
};
