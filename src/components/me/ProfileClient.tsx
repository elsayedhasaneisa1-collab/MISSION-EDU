"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, CircleCheck, Flame, Lock, Shield, Sparkles, Trophy } from "lucide-react";
import { PlayerCard } from "@/components/gamification/PlayerCard";
import { LevelUpCelebration } from "@/components/gamification/LevelUpCelebration";
import { ShareButtons } from "@/components/gamification/ShareButtons";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { REASON_LABELS, avatarSrc, type LevelInfo, defaultAvatarKey } from "@/lib/gamification";
import { timeAgoAr, cn } from "@/lib/utils";

type ProfileStudent = {
  id: string;
  name: string;
  handle: string;
  grade: string;
  gender: string;
  governorate: string | null;
  avatarKey: string | null;
  points: number;
  streakCount: number;
  longestStreak: number;
};

type AvatarOption = { key: string; src: string; minLevel: number };
type BadgeItem = { key: string; label: string; description: string; earned: boolean };
type MissionItem = { key: string; label: string; done: boolean };
type SavedItem = { id: string; title: string; subject: string; kind: string };
type LedgerItem = { id: string; delta: number; reason: string; createdAt: string };

export function ProfileClient({
  student,
  level,
  avatarOptions,
  ledger,
  badges = [],
  missions = [],
  saved = [],
  weeklyRank = null,
}: {
  student: ProfileStudent;
  level: LevelInfo;
  avatarOptions: AvatarOption[];
  ledger: LedgerItem[];
  badges?: BadgeItem[];
  missions?: MissionItem[];
  saved?: SavedItem[];
  weeklyRank?: number | null;
}) {
  const toast = useToast();
  const [avatarKey, setAvatarKey] = useState(student.avatarKey ?? defaultAvatarKey(student.gender));
  const [busy, setBusy] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [loggedOut, setLoggedOut] = useState(false);

  const chooseAvatar = async (key: string) => {
    setBusy(true);
    try {
      const res = await fetch("/api/me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "avatar", key }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.notify({ type: "error", message: data.error ?? "مقدرناش نغيّر الأفاتار" });
        return;
      }
      setAvatarKey(key);
      toast.notify({ type: "success", message: "الأفاتار اتغيّر" });
    } catch {
      toast.notify({ type: "error", message: "الاتصال مقطوع، جرّب تاني" });
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "password", currentPassword: current, newPassword: next }),
      });
      const data = (await res.json()) as { error?: string; relogin?: boolean };
      if (!res.ok) {
        toast.notify({ type: "error", message: data.error ?? "مقدرناش نغيّر كلمة المرور" });
        return;
      }
      setLoggedOut(true);
      toast.notify({ type: "success", title: "تم", message: "غيّرت كلمة المرور. سجّل دخولك تاني." });
    } catch {
      toast.notify({ type: "error", message: "الاتصال مقطوع، جرّب تاني" });
    } finally {
      setBusy(false);
    }
  };

  const field = "min-h-[46px] w-full rounded-btn border-2 border-ink bg-paper px-3.5 text-[16px] font-semibold text-ink outline-none focus:border-cobalt sm:text-[14px]";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <PlayerCard
          name={student.name}
          handle={student.handle}
          grade={student.grade}
          gender={student.gender}
          governorate={student.governorate}
          avatarKey={avatarKey}
          points={student.points}
          streakCount={student.streakCount}
          badges={badges.filter((badge) => badge.earned).map((badge) => badge.label)}
          rank={weeklyRank ?? undefined}
        />
        <LevelUpCelebration
          studentId={student.id}
          name={student.name}
          handle={student.handle}
          gender={student.gender}
          avatarKey={avatarKey}
          points={student.points}
        />

        <div className="rounded-card border-[3px] border-ink bg-cobalt p-4 text-cream shadow-pop">
          <p className="flex items-center gap-2 font-lalezar text-[18px]">
            <Trophy className="h-5 w-5 text-lime" aria-hidden="true" />
            {weeklyRank ? `ترتيبك هذا الأسبوع #${weeklyRank.toLocaleString("ar-EG")}` : "لسه مفيش نقاط هذا الأسبوع"}
          </p>
          <p className="mt-1.5 text-[12.5px] font-bold text-cream/90">
            اجمع نقاط من الدخول اليومي والشروحات والردود، وخليك في قايمة أوائل الأسبوع.
          </p>
          <Link
            href="/certificate"
            className="press-pop mt-3 inline-flex min-h-[42px] items-center gap-2 rounded-full border-2 border-ink bg-lime px-4 text-[12.5px] font-extrabold text-ink shadow-pop-sm"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            استخرج شهادة إنجاز
          </Link>
          <div className="mt-4 rounded-btn border-2 border-cream/30 bg-cream/10 p-3">
            <p className="mb-2 text-[12px] font-extrabold text-lime">شارك إنجازك وافتخر بيه</p>
            <ShareButtons name={student.name} level={level.level} tier={level.tier.title} points={student.points} size="sm" />
          </div>
        </div>

        <section className="grid grid-cols-2 gap-3" aria-label="الاستريك">
          <div className="rounded-card border-2 border-ink bg-tangerine p-4 text-center shadow-pop-sm">
            <p className="flex items-center justify-center gap-1 font-lalezar text-[28px] leading-none text-ink">
              <Flame className="h-5 w-5" aria-hidden="true" />
              {student.streakCount.toLocaleString("en-US")}
            </p>
            <p className="mt-1 text-[12px] font-extrabold text-ink">أيام متواصلة</p>
          </div>
          <div className="rounded-card border-2 border-ink bg-paper p-4 text-center shadow-pop-sm">
            <p className="font-lalezar text-[28px] leading-none text-cobalt">{student.longestStreak.toLocaleString("en-US")}</p>
            <p className="mt-1 text-[12px] font-extrabold text-ink">أطول استريك</p>
          </div>
        </section>

        <section className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop" aria-labelledby="pwd-title">
          <h2 id="pwd-title" className="flex items-center gap-2 font-lalezar text-[18px] text-ink">
            <Shield className="h-4.5 w-4.5" aria-hidden="true" />
            تغيير كلمة المرور
          </h2>
          {loggedOut ? (
            <p className="mt-3 rounded-btn border-2 border-ink bg-lime p-3 text-[13px] font-extrabold text-ink">
              اتقفلت الجلسة. <a href="/register" className="underline">سجّل دخولك من هنا</a>.
            </p>
          ) : (
            <form onSubmit={changePassword} className="mt-3 grid gap-3">
              <input className={field} type="password" dir="ltr" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="كلمة المرور الحالية" autoComplete="current-password" required />
              <input className={field} type="password" dir="ltr" value={next} onChange={(e) => setNext(e.target.value)} placeholder="كلمة مرور جديدة (8 حروف على الأقل)" autoComplete="new-password" minLength={8} required />
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                {busy ? "بنحفظ…" : "غيّر كلمة المرور"}
              </Button>
            </form>
          )}
        </section>
      </div>

      <div className="min-w-0 space-y-6">
        <section className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-5" aria-labelledby="avatar-title">
          <h2 id="avatar-title" className="font-lalezar text-[20px] text-ink">اختار أفاتارك</h2>
          <p className="mt-1 text-[12.5px] font-bold text-ink/65">كل أفاتار بيتفتح لما توصل لمستوى معين. اتفتح لك {avatarOptions.filter((a) => a.minLevel <= level.level).length.toLocaleString("en-US")} من {avatarOptions.length.toLocaleString("en-US")}.</p>
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {avatarOptions.map((avatar) => {
              const unlocked = avatar.minLevel <= level.level;
              const selected = avatar.key === avatarKey;
              return (
                <li key={avatar.key}>
                  <button
                    type="button"
                    disabled={!unlocked || busy || selected}
                    onClick={() => chooseAvatar(avatar.key)}
                    aria-pressed={selected}
                    aria-label={unlocked ? `أفاتار ${avatar.key}` : `أفاتار مقفول، يفتح عند المستوى ${avatar.minLevel}`}
                    className={cn(
                      "relative grid w-full place-items-center rounded-card border-2 p-2 transition-transform",
                      selected ? "border-ink bg-lime shadow-pop-sm" : "border-ink/25 bg-cream",
                      unlocked ? "hover:-translate-y-0.5" : "opacity-55",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={avatar.src ?? avatarSrc(avatar.key, student.gender)} alt="" width={72} height={72} className="h-16 w-16 rounded-full" />
                    {!unlocked ? (
                      <span className="absolute bottom-1 left-1 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-1.5 py-0.5 text-[10px] font-extrabold text-ink">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        مستوى {avatar.minLevel}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {missions.length > 0 ? (
          <section className="rounded-card border-[3px] border-ink bg-butter p-4 shadow-pop sm:p-5" aria-labelledby="missions-title">
            <h2 id="missions-title" className="flex items-center gap-2 font-lalezar text-[20px] text-ink">
              <Flame className="h-5 w-5 text-vermilion" aria-hidden="true" />
              مهام النهاردة
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {missions.map((mission) => (
                <li
                  key={mission.key}
                  className={cn(
                    "flex min-h-[54px] items-center gap-2.5 rounded-btn border-2 p-3 text-[12.5px] font-extrabold",
                    mission.done ? "border-ink bg-lime text-ink" : "border-ink/20 bg-paper text-ink/75",
                  )}
                >
                  <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink", mission.done ? "bg-ink text-lime" : "bg-cream text-ink/50")}>
                    <CircleCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {mission.label}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {badges.length > 0 ? (
          <section className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-5" aria-labelledby="badges-title">
            <h2 id="badges-title" className="flex items-center gap-2 font-lalezar text-[20px] text-ink">
              <Trophy className="h-5 w-5 text-cobalt" aria-hidden="true" />
              شارات الإنجاز ({badges.filter((badge) => badge.earned).length.toLocaleString("ar-EG")}/{badges.length.toLocaleString("ar-EG")})
            </h2>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {badges.map((badge) => (
                <li
                  key={badge.key}
                  className={cn(
                    "flex min-w-0 items-start gap-2.5 rounded-btn border-2 p-3",
                    badge.earned ? "border-ink bg-lime/45" : "border-ink/15 bg-cream",
                  )}
                >
                  <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink", badge.earned ? "bg-cobalt text-cream" : "bg-butter text-ink/45")}>
                    {badge.earned ? <Sparkles className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  <span className="min-w-0">
                    <span className={cn("block text-[13.5px] font-extrabold", badge.earned ? "text-ink" : "text-ink/65")}>{badge.label}</span>
                    <span className="block text-[11.5px] font-semibold leading-relaxed text-ink/60">{badge.description}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {saved.length > 0 ? (
          <section className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-5" aria-labelledby="saved-title">
            <h2 id="saved-title" className="flex items-center gap-2 font-lalezar text-[20px] text-ink">
              <Bookmark className="h-5 w-5 text-vermilion" aria-hidden="true" />
              محفوظاتي للمراجعة
            </h2>
            <ul className="mt-3 divide-y-2 divide-dashed divide-ink/15">
              {saved.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-0.5 text-[11px] font-extrabold text-ink">{item.subject}</span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-extrabold text-ink">{item.title}</span>
                  <Link href={`/board?subject=${encodeURIComponent(item.subject)}`} className="shrink-0 text-[11.5px] font-extrabold text-cobalt underline underline-offset-4">
                    افتح
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-5" aria-labelledby="ledger-title">
          <h2 id="ledger-title" className="font-lalezar text-[20px] text-ink">آخر حركات النقاط</h2>
          {ledger.length === 0 ? (
            <p className="mt-3 text-[13px] font-bold text-ink/65">لسه مفيش حركات. ابدأ بتسجيل الدخول اليومي.</p>
          ) : (
            <ul className="mt-3 divide-y-2 divide-dashed divide-ink/15">
              {ledger.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-extrabold text-ink">{REASON_LABELS[item.reason] ?? item.reason}</span>
                    <span className="block text-[11.5px] font-bold text-ink/60">{timeAgoAr(item.createdAt)}</span>
                  </span>
                  <span className={cn("shrink-0 font-lalezar text-[17px]", item.delta >= 0 ? "text-cobalt" : "text-vermilion")}>
                    {item.delta > 0 ? "+" : ""}
                    {item.delta.toLocaleString("en-US")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default ProfileClient;
