import Link from "next/link";
import { getLeaderboard } from "@/db/points";
import { getWeeklyLeaderboard } from "@/db/engagement";
import { LeaderboardTabs } from "@/components/gamification/LeaderboardTabs";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** قسم الصفحة الرئيسية: أوائل المنصة (أول 10 حسب النقاط) */
export async function LeaderboardSection() {
  let rows: Awaited<ReturnType<typeof getLeaderboard>> = [];
  let weekly: Awaited<ReturnType<typeof getWeeklyLeaderboard>> = [];
  try {
    [rows, weekly] = await Promise.all([getLeaderboard(10), getWeeklyLeaderboard(10)]);
  } catch {
    rows = [];
    weekly = [];
  }

  return (
    <section id="leaderboard" className="relative scroll-mt-28 overflow-hidden bg-cream py-12 sm:py-20">
      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            kicker="المتصدرين"
            title="أوائل المنصة"
            body="كل يوم تدخل المنصة بتكسب نقاط، وكل شرح وإجابة مفيدة بتزوّد رصيدك. النقاط بتحدد مستواك وشكل أفاتارك."
            tone="tangerine"
          />
          <Link
            href="/register"
            className="press-pop inline-flex min-h-[50px] items-center justify-center rounded-full border-[3px] border-ink bg-cobalt px-6 text-[15px] font-extrabold text-cream shadow-pop"
          >
            ابدأ وخليك في الترتيب
          </Link>
        </div>
        <div className="mt-8 max-w-2xl">
          <LeaderboardTabs allTime={rows} weekly={weekly} />
        </div>
      </div>
    </section>
  );
}

export default LeaderboardSection;
