export type AdminUser = {
  id: string;
  name: string;
  handle: string;
  phone: string | null;
  governorate: string | null;
  accountType: string;
  gender: string;
  role: string;
  status: string;
  points: number;
  createdAt: string;
};

export type AdminPost = {
  id: string;
  title: string;
  kind: string;
  subject: string;
  status: string;
  moderationStatus: string;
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
  socials: AdminSocialLink[];
};
