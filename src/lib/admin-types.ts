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
};
