import { Flame, Send, Sparkles, Trophy } from "lucide-react";
import { avatarSrc, levelInfo } from "@/lib/gamification";
import { cn } from "@/lib/utils";
import { ShareAchievementButtons } from "@/components/gamification/ShareAchievementButtons";
import { LevelUpCelebration } from "@/components/gamification/LevelUpCelebration";

/**
 * بطاقة إنجاز الطالب الاحترافية:
 * هوية واضحة، مستوى وتقدم، استريك، أزرار مشاركة واتساب/تيليجرام،
 * واحتفال متحرك لحظة الترقية.
 */
export function PlayerCard({
  name,
  handle,
  grade,
  gender,
  governorate,
  avatarKey,
  points,
  streakCount = 0,
  rank,
  shareHandle,
  celebrate = true,
  className,
}: {
  name: string;
  handle: string;
  grade: string;
  gender: string | null | undefined;
  governorate?: string | null;
  avatarKey: string | null | undefined;
  points: number;
  streakCount?: number;
  rank?: number;
  /** عند تمريره تظهر أزرار مشاركة الإنجاز */
  shareHandle?: string;
  celebrate?: boolean;
  className?: string;
}) {
  const info = levelInfo(points);
  const tier = info.tier;
  const src = avatarSrc(avatarKey, gender);
  const celebrationHandle = shareHandle ?? handle;

  return (
    <article
      aria-label={`بطاقة ${name}، ${tier.title}، مستوى ${info.level}، ${points} نقطة`}
      className={cn(
        "relative w-full overflow-hidden rounded-[28px] border-[3px] border-ink bg-paper shadow-pop transition-transform duration-200 hover:-translate-y-0.5",
        className,
      )}
    >
      {celebrate ? <LevelUpCelebration level={info.level} tierTitle={tier.title} handle={celebrationHandle} points={points} /> : null}

      {/* رأس البطاقة */}
      <div className={cn("relative overflow-hidden border-b-[3px] border-ink px-4 pb-4 pt-3.5 sm:px-5", tier.badge)}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(currentColor_1.5px,transparent_1.6px)] [background-size:18px_18px] text-ink"
        />
        <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full border-[10px] border-ink/10" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-12 -left-6 h-28 w-28 rounded-full border-[10px] border-ink/10" />

        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1 text-[11.5px] font-black text-ink shadow-pop-sm">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-cobalt" aria-hidden="true" />
            <span className="truncate">
              {tier.title} · Lv {info.level}
            </span>
          </span>

          {rank ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-ink px-3 py-1 font-lalezar text-[14px] leading-none text-lime shadow-pop-sm" aria-label={`الترتيب ${rank}`}>
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />#{rank.toLocaleString("en-US")}
            </span>
          ) : (
            <span className="shrink-0 rounded-full border-2 border-ink bg-ink px-2.5 py-1 font-lalezar text-[12px] leading-none text-lime shadow-pop-sm">
              {points.toLocaleString("en-US")} XP
            </span>
          )}
        </div>
      </div>

      {/* الهوية */}
      <div className="relative px-4 pt-4 sm:px-5">
        <div className="flex items-center gap-3">
          <span className={cn("relative grid h-[78px] w-[78px] shrink-0 place-items-center overflow-hidden rounded-[25px] border-[3px] border-ink bg-cream p-1 shadow-pop-sm", tier.frame)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              width={70}
              height={70}
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-[19px] object-cover"
            />
            <span className="absolute -bottom-1.5 -left-1.5 grid h-8 min-w-8 place-items-center rounded-full border-2 border-ink bg-lime px-1 font-lalezar text-[13px] leading-none text-ink shadow-pop-sm">
              {info.level}
            </span>
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="break-words font-lalezar text-[24px] font-normal leading-[1.16] text-ink">{name}</h3>
            <p dir="ltr" className="mt-1 truncate text-left text-[12.5px] font-extrabold text-ink/60">
              @{handle}
            </p>
            {streakCount > 0 ? (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-tangerine px-2.5 py-0.5 text-[11.5px] font-black text-ink shadow-pop-sm">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {streakCount.toLocaleString("en-US")} يوم متواصل
              </span>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="inline-flex min-w-0 max-w-full items-center rounded-full border-2 border-ink bg-paper px-3 py-1 text-[11.5px] font-extrabold text-ink">
            <span className="truncate">{grade}</span>
          </span>
          {governorate ? (
            <span className="inline-flex min-w-0 max-w-full items-center rounded-full border-2 border-ink bg-paper px-3 py-1 text-[11.5px] font-extrabold text-ink">
              <span className="truncate">{governorate}</span>
            </span>
          ) : null}
        </div>

        <div className="mt-4 rounded-btn border-2 border-ink/10 bg-cream p-3">
          <div className="flex items-center justify-between gap-3 text-[12px] font-extrabold">
            <span className="shrink-0 text-ink">{points.toLocaleString("en-US")} نقطة</span>
            <span className="min-w-0 truncate text-left text-ink/62">
              {info.next === null ? "وصلت لأعلى مستوى" : `باقي ${info.toNext.toLocaleString("en-US")} للمستوى ${info.level + 1}`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="التقدم للمستوى التالي"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={info.progress}
            className="mt-2 h-3.5 overflow-hidden rounded-full border-2 border-ink bg-paper"
          >
            <div
              className={cn("h-full rounded-full transition-[width] duration-700", tier.badge)}
              style={{ width: `${Math.max(4, info.progress)}%` }}
            />
          </div>
        </div>

        {shareHandle ? (
          <div className="mt-4 border-t-2 border-dashed border-ink/15 pt-4">
            <p className="mb-2 flex items-center justify-center gap-1.5 text-center text-[12px] font-black text-ink/70">
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              شارك إنجازك مع أصحابك
            </p>
            <ShareAchievementButtons handle={shareHandle} level={info.level} tierTitle={tier.title} />
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default PlayerCard;
