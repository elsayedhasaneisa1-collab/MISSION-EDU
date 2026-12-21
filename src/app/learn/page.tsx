import { pageMeta } from "@/lib/seo";
import { AnnouncementBanner } from "@/components/gamification/AnnouncementBanner";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LearningHub } from "@/components/learning/LearningHub";
import { ensureSeed, getFeed } from "@/db/queries";
import { LEARNING_PATHS, BRANCHES, GRADE_OPTIONS } from "@/lib/learning-catalog";
import { getCurrentStudent } from "@/lib/session";
import type { BranchFilter } from "@/lib/learning-catalog";

export const dynamic = "force-dynamic";

export const metadata = pageMeta("مركز التعلّم والمسارات الدراسية", "خطط مذاكرة قصيرة لطلاب الثانوية العامة: افهم الدرس، شوف مثال، طبّق، راجع، واستفد من شروحات زمايلك على MISSION EDU.");

type SearchParams = {
  subject?: string;
  branch?: string;
};

export default async function LearningPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  await ensureSeed();
  const me = await getCurrentStudent();
  const requestedSubject = params.subject?.trim() ?? "";
  const subject = LEARNING_PATHS.find((item) => item.subject === requestedSubject)?.subject ?? "";
  const requestedBranch = params.branch ?? "الكل";
  const branch = BRANCHES.includes(requestedBranch as BranchFilter)
    ? (requestedBranch as BranchFilter)
    : "الكل";

  const lessons = await getFeed({
    kind: "lesson",
    viewerId: me?.id ?? null,
    limit: 24,
  });

  const validGrade =
    me?.grade && (GRADE_OPTIONS as readonly string[]).includes(me.grade) ? me.grade : "تالتة ثانوي";

  return (
    <>
      <SiteHeader />
      <AnnouncementBanner />
      <main id="main">
        <LearningHub
          lessons={lessons}
          studentId={me?.id ?? null}
          initialGrade={validGrade}
          initialBranch={branch}
          initialSubject={subject}
        />
      </main>
      <SiteFooter />
    </>
  );
}
