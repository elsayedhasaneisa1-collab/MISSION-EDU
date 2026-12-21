import Link from "next/link";
import { ProfileClient } from "@/components/me/ProfileClient";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ButtonLink } from "@/components/ui/Button";
import { getLedger } from "@/db/points";
import { getSavedPosts, getStudentStats, getTodayActivity, getWeeklyLeaderboard } from "@/db/engagement";
import { getCurrentStudent } from "@/lib/session";
import { AVATARS, BADGES, avatarGender, buildDailyMissions, earnedBadges, levelInfo } from "@/lib/gamification";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta("ملفي الشخصي", "بطاقتك، مستواك، نقاطك، الاستريك، وأفاتارك على MISSION EDU.");

export default async function MePage() {
  const me = await getCurrentStudent();

  let profileExtras = null;
  if (me) {
    const [stats, activity, saved, weekly, ledger] = await Promise.all([
      getStudentStats(me.id),
      getTodayActivity(me.id),
      getSavedPosts(me.id, 6),
      getWeeklyLeaderboard(50),
      getLedger(me.id, 20),
    ]);
    const earned = earnedBadges(stats, { points: me.points, streak: me.streakCount, longestStreak: me.longestStreak });
    const rankIndex = weekly.findIndex((row) => row.id === me.id);
    profileExtras = {
      badges: BADGES.map((badge) => ({ ...badge, earned: earned.some((item) => item.key === badge.key) })),
      missions: buildDailyMissions(activity),
      saved,
      weeklyRank: rankIndex >= 0 ? rankIndex + 1 : null,
      ledger,
    };
  }

  return (
    <>
      <SiteHeader />
      <main className="relative overflow-hidden bg-cream px-4 py-8 sm:px-6 sm:py-12">
        <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1100px]">
          {!me ? (
            <section className="mx-auto max-w-[520px] rounded-hero border-[3px] border-ink bg-paper p-6 text-center shadow-pop sm:p-8">
              <h1 className="font-lalezar text-[26px] text-ink">سجّل دخولك عشان تشوف ملفك</h1>
              <p className="mt-3 text-[14px] leading-[1.9] text-ink/75">بطاقتك ونقاطك واستريكك بتتحفظ على حسابك.</p>
              <div className="mt-6">
                <ButtonLink href="/register" variant="primary" size="md">
                  الدخول / إنشاء حساب
                </ButtonLink>
              </div>
            </section>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="font-lalezar text-[clamp(1.9rem,6vw,2.8rem)] leading-tight text-ink">ملفي الشخصي</h1>
                <p className="mt-1 text-[14px] font-bold text-ink/70">
                  <Link href="/board" className="underline decoration-ink/30 underline-offset-4 hover:text-cobalt">
                    ارجع للوحة الطلاب
                  </Link>
                </p>
              </div>
              <ProfileClient
                student={{
                  id: me.id,
                  name: me.name,
                  handle: me.handle,
                  grade: me.grade,
                  gender: me.gender,
                  governorate: me.governorate,
                  avatarKey: me.avatarKey,
                  points: me.points,
                  streakCount: me.streakCount,
                  longestStreak: me.longestStreak,
                }}
                level={levelInfo(me.points)}
                avatarOptions={AVATARS.filter((a) => a.gender === avatarGender(me.gender)).map((a) => ({
                  key: a.key,
                  src: a.src,
                  minLevel: a.minLevel,
                }))}
                ledger={profileExtras?.ledger ?? []}
                badges={profileExtras?.badges ?? []}
                missions={profileExtras?.missions ?? []}
                saved={profileExtras?.saved ?? []}
                weeklyRank={profileExtras?.weeklyRank ?? null}
              />
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
