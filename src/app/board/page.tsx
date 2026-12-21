import { pageMeta } from "@/lib/seo";
import { BoardClient } from "@/components/board/BoardClient";
import { AnnouncementBanner } from "@/components/gamification/AnnouncementBanner";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import {
  ensureSeed,
  getBoardStats,
  getFeed,
  getSubjectsInUse,
  getTopStudents,
} from "@/db/queries";
import { getCurrentStudent } from "@/lib/session";
import type { PostKind } from "@/db/schema";

export const dynamic = "force-dynamic";

export const metadata = pageMeta("لوحة الطلاب", "شروحات يوتيوب وطلبات مساعدة من طلاب الثانوية العامة لبعضهم — دوّر، فلتر، اتفاعل، وانشر شرحك.");

type SearchParams = {
  kind?: string;
  subject?: string;
  grade?: string;
  q?: string;
  mode?: string;
};

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  await ensureSeed();

  const kind: PostKind | "all" =
    params.kind === "lesson" || params.kind === "request" ? params.kind : "all";
  const subject = params.subject && params.subject.trim() ? params.subject.trim() : "الكل";
  const q = params.q?.trim() ?? "";

  const me = await getCurrentStudent();
  const grade = params.grade?.trim() || "الكل";
  const [items, stats, subjects, top] = await Promise.all([
    getFeed({ kind, subject, grade, q, viewerId: me?.id ?? null, limit: 30 }),
    getBoardStats(),
    getSubjectsInUse(),
    getTopStudents(10),
  ]);

  return (
    <>
      <SiteHeader />
      <AnnouncementBanner />
      <main id="main">
        <BoardClient
          initialItems={items}
          initialStats={stats}
          initialSubjects={subjects}
          initialTop={top}
          me={
            me
              ? {
                  id: me.id,
                  name: me.name,
                  handle: me.handle,
                  grade: me.grade,
                  city: me.city,
                  governorate: me.governorate,
                  gender: me.gender,
                  phone: me.phone,
                  avatarKey: me.avatarKey,
                  streakCount: me.streakCount,
                  tone: me.tone,
                  points: me.points,
                  badges: me.badges,
                }
              : null
          }
          initialFilters={{ kind, subject, grade, q }}
          autoJoin={params.mode === "join"}
          autoPublish={params.mode === "publish"}
        />
      </main>
      <SiteFooter />
    </>
  );
}
