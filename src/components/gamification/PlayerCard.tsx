import { Flame, Trophy } from "lucide-react";
import { avatarSrc, levelInfo } from "@/lib/gamification";
import { cn } from "@/lib/utils";

/**
 * بطاقة الطالب: شريط فئة + أفاتار متداخل + الاسم واليوزر + الشارات + المستوى والنقاط.
 * ترتيب الطبقات: الشريط في الخلفية، والمحتوى فوقه دايماً (relative z-10) عشان مفيش حاجة تتغطى.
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
  badges = [],
  compact = false,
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
  badges?: string[];
  compact?: boolean;
  className?: string;
}) {
  const info = levelInfo(points);
  const tier = info.tier;
  const src = avatarSrc(avatarKey, gender);
  const bannerHeight = compact ? "h-14" : "h-20";
  const avatarBox = compact ? "h-16 w-16" : "h-20 w-20";
  const avatarSize = compact ? 56 : 72;

  return (
    <article
      aria-label={`بطاقة ${name}، ${tier.title}، مستوى ${info.level}`}
      className={cn(
        "relative isolate overflow-hidden rounded-card border-[3px] bg-paper shadow-pop",
        tier.frame,
        className,
      )}
    >
      {/* 1) شريط الفئة في الخلفية */}
      <div className={cn("pointer-events-none absolute inset-x-0 top-0 z-0", bannerHeight, tier.badge)} aria-hidden="true">
        <span className="absolute inset-0 opacity-25 [background-image:radial-gradient(currentColor_1.4px,transparent_1.5px)] [background-size:16px_16px] text-ink" />
      </div>

      {/* 2) المحتوى فوق الشريط */}
      <div className="relative z-10 px-4 pb-4">
        <div className={cn("flex items-center justify-between gap-2", compact ? "h-14" : "h-20")}>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-3 py-1 text-[11.5px] font-extrabold text-lime shadow-pop-sm">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            مستوى {info.level.toLocaleString("en-US")}
          </span>
          {rank ? (
            <span
              dir="ltr"
              className="rounded-full border-2 border-ink bg-lime px-2.5 py-1 font-lalezar text-[14px] leading-none text-ink shadow-pop-sm"
              aria-label={`الترتيب ${rank}`}
            >
              #{rank.toLocaleString("en-US")}
            </span>
          ) : (
            <span className="max-w-[55%] truncate rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-[11.5px] font-extrabold text-ink">
              {tier.title}
            </span>
          )}
        </div>

        <div className={cn("-mt-7 flex items-end gap-3", compact && "-mt-6")}>
          <span
            className={cn(
              "grid shrink-0 place-items-center rounded-full border-[3px] bg-paper shadow-pop-sm",
              avatarBox,
              tier.frame,
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" width={avatarSize} height={avatarSize} className="rounded-full" style={{ width: avatarSize, height: avatarSize }} />
          </span>
          <div className="min-w-0 flex-1 pb-1">
            <p className={cn("truncate font-lalezar leading-tight text-ink", compact ? "text-[18px]" : "text-[21px]")}>{name}</p>
            <p className="truncate text-[12px] font-bold text-ink/60" dir="ltr">
              @{handle}
            </p>
          </div>
        </div>

        <div className={cn("flex flex-wrap gap-1.5", compact ? "mt-3" : "mt-4")}>
          <span className="rounded-full border-2 border-ink bg-cream px-3 py-1 text-[12px] font-extrabold text-ink">{grade}</span>
          {governorate ? (
            <span className="rounded-full border-2 border-ink bg-cream px-3 py-1 text-[12px] font-extrabold text-ink">{governorate}</span>
          ) : null}
          {streakCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-vermilion px-3 py-1 text-[12px] font-extrabold text-ink">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              استريك {streakCount.toLocaleString("en-US")} يوم
            </span>
          ) : null}
        </div>

        {badges.length > 0 ? (
          <ul className={cn("flex flex-wrap gap-1.5", compact ? "mt-2.5" : "mt-3")} aria-label="الشارات">
            {badges.slice(0, compact ? 3 : 5).map((badge) => (
              <li
                key={badge}
                className="rounded-full border-2 border-ink bg-cobalt px-2.5 py-0.5 text-[11px] font-extrabold text-cream"
              >
                {badge}
              </li>
            ))}
            {badges.length > (compact ? 3 : 5) ? (
              <li className="rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                +{(badges.length - (compact ? 3 : 5)).toLocaleString("en-US")}
              </li>
            ) : null}
          </ul>
        ) : null}

        <div className={cn(compact ? "mt-3.5" : "mt-5")}>
          <div className="flex items-end justify-between gap-2">
            <span className="font-lalezar text-[22px] leading-none text-ink">
              {points.toLocaleString("en-US")}
              <span className="mr-1 font-alexandria text-[12px] font-extrabold text-ink/65">نقطة</span>
            </span>
            <span className="pb-0.5 text-[11.5px] font-extrabold text-ink/65">
              {info.next === null
                ? "أعلى مستوى"
                : `باقي ${info.toNext.toLocaleString("en-US")} للمستوى ${(info.level + 1).toLocaleString("en-US")}`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="التقدم للمستوى التالي"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={info.progress}
            className="mt-2 h-3.5 overflow-hidden rounded-full border-2 border-ink bg-butter"
          >
            <div
              className={cn("h-full rounded-full transition-[width] duration-500", tier.badge)}
              style={{ width: `${info.progress}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-extrabold text-ink/55">
            فئة {tier.title} · {info.progress.toLocaleString("en-US")}٪ للمستوى الجاي
          </p>
        </div>
      </div>
    </article>
  );
}

export default PlayerCard;
