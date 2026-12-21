import { Flame, Sparkles } from "lucide-react";
import { avatarSrc, levelInfo } from "@/lib/gamification";
import { cn } from "@/lib/utils";

/**
 * بطاقة اللاعب الاحترافية — نسخة ثابتة بدون تداخلات أو قص:
 * أفاتار واضح، الاسم واليوزر، المستوى، النقاط، الاستريك وشريط التقدم.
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
  className?: string;
}) {
  const info = levelInfo(points);
  const tier = info.tier;
  const src = avatarSrc(avatarKey, gender);

  return (
    <article
      aria-label={`بطاقة ${name}، ${tier.title}، مستوى ${info.level}، ${points} نقطة`}
      className={cn("relative w-full overflow-hidden rounded-card border-[3px] border-ink bg-paper shadow-pop", className)}
    >
      {/* شريط هوية علوي ثابت */}
      <div className={cn("h-2.5 w-full border-b-[3px] border-ink", tier.badge)} aria-hidden="true" />

      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className={cn("inline-flex min-w-0 items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-[11.5px] font-black shadow-pop-sm", tier.badge, tier.text)}>
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {tier.title} · مستوى {info.level}
            </span>
          </span>

          {rank ? (
            <span className="shrink-0 rounded-full border-2 border-ink bg-ink px-3 py-1 font-lalezar text-[14px] leading-none text-lime shadow-pop-sm" aria-label={`الترتيب ${rank}`}>
              #{rank.toLocaleString("en-US")}
            </span>
          ) : (
            <span className="shrink-0 rounded-full border-2 border-ink bg-paper px-2.5 py-1 font-lalezar text-[12px] leading-none text-ink shadow-pop-sm">
              {points.toLocaleString("en-US")} XP
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className={cn("grid h-[76px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-[24px] border-[3px] bg-cream p-1 shadow-pop-sm", tier.frame)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              width={68}
              height={68}
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-[18px] object-cover"
            />
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="break-words font-lalezar text-[23px] font-normal leading-[1.18] text-ink">{name}</h3>
            <p dir="ltr" className="mt-1 truncate text-left text-[12.5px] font-extrabold text-ink/60">
              @{handle}
            </p>
            {streakCount > 0 ? (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-tangerine px-2.5 py-0.5 text-[11.5px] font-black text-ink">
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
              className={cn("h-full rounded-full transition-[width] duration-500", tier.badge)}
              style={{ width: `${Math.max(4, info.progress)}%` }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default PlayerCard;
