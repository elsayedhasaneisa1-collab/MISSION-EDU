import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { students } from "@/db/schema";
import { getStudentByHandle } from "@/db/queries";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PlayerCard } from "@/components/gamification/PlayerCard";
import { ShareProfileButton } from "@/components/gamification/ShareProfileButton";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  const student = await getStudentByHandle(handle);
  if (!student) return pageMeta("بطاقة طالب", "بطاقة طالب على منصة MISSION EDU");
  return pageMeta(`بطاقة ${student.name}`, `مستوى ${student.points} نقطة على منصة MISSION EDU — ${student.grade}`);
}

export default async function PublicProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const student = await getStudentByHandle(handle);
  if (!student || student.status !== "active") notFound();

  const rankRows = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(students)
    .where(
      sql`${students.role} <> 'owner' AND ${students.status} = 'active' AND ${students.points} > ${student.points}`,
    );
  const rank = (rankRows[0]?.total ?? 0) + 1;

  return (
    <>
      <SiteHeader />
      <main className="relative overflow-hidden bg-cream px-4 py-8 sm:px-6 sm:py-12">
        <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-[430px]">
          <p className="mb-4 text-center font-aref text-[20px] text-cobalt">بطاقة الطالب على MISSION EDU</p>
          <PlayerCard
            name={student.name}
            handle={student.handle}
            grade={student.grade}
            gender={student.gender}
            governorate={student.governorate ?? student.city}
            avatarKey={student.avatarKey}
            points={student.points}
            streakCount={student.streakCount}
            rank={rank}
            shareHandle={student.handle}
          />

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-card border-2 border-ink bg-paper p-4 text-center shadow-pop-sm">
              <p className="font-lalezar text-[26px] leading-none text-cobalt">{student.streakCount.toLocaleString("en-US")}</p>
              <p className="mt-1 text-[12px] font-extrabold text-ink/70">أيام استريك</p>
            </div>
            <div className="rounded-card border-2 border-ink bg-paper p-4 text-center shadow-pop-sm">
              <p className="font-lalezar text-[26px] leading-none text-vermilion">{student.longestStreak.toLocaleString("en-US")}</p>
              <p className="mt-1 text-[12px] font-extrabold text-ink/70">أطول استريك</p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <ShareProfileButton handle={student.handle} />
            <a
              href="/register"
              className="press-pop inline-flex min-h-[44px] items-center justify-center rounded-full border-[3px] border-ink bg-cobalt px-4 text-[13.5px] font-extrabold text-cream shadow-pop-sm"
            >
              اعمل بطاقتك وابدأ التعلّم
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
