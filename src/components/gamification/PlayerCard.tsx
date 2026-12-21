import Link from "next/link";
import { Flame, Sparkles, Trophy } from "lucide-react";
import { ShareButtons } from "@/components/gamification/ShareButtons";
import { avatarSrc, levelInfo } from "@/lib/gamification";
import { cn } from "@/lib/utils";

/**
 * بطاقة الطالب الاحترافية: شريط الفئة + أفاتار بحلقة تقدم + الاسم والبيانات + إحصائيات + شارات + مشاركة.
 * ترتيب الطبقات: الشريط في الخلفية والمحتوى فوقه دائماً (z-10) عشان مفيش حاجة تتغطى.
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
  showShare = true,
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
  showShare?: boolean;
  className?: string;
}) {
  const info = levelInfo(points);
  const tier = info.tier;
  const src = avatarSrc(avatarKey, gender);
  const bandHeight = compact ? "h-20" : "h-28";
  const ringSize = compact ? 86 : 108;
  const avatarSize = ringSize - 22;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(100, Math.max(0, info.progress)) / 100);

  return (
    <article
      aria-label={`بطاقة ${name}، ${tier.title}، مستوى ${info.level}، ${points} نقطة`}
      className={cn(
        "relative isolate overflow-hidden rounded-[28px] border-[3px] border-ink bg-paper shadow-pop-lg",
        className,
      )}
    >
      {/* 1) شريط الفئة في الخلفية */}
      <div className={cn("pointer-events-none absolute inset-x-0 top-0 z-0", bandHeight, tier.badge)} aria-hidden="true">
        <span className="absolute inset-0 opacity-25 [background-image:radial-gradient(currentColor_1.4px,transparent_1.5px)] [background-size:16px_16px] text-ink" />
        <span className="stripe-pattern absolute inset-0 text-ink opacity-[0.12]" />
      </div>

      {/* 2) المحتوى فوق الشريط */}
      <div className="relative z-10 px-4 pb-4">
        <div className={cn("flex items-start justify-between gap-2 pt-3", bandHeight)}>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-2.5 py-1 text-[10.5px] font-extrabold text-lime shadow-pop-sm">
            <Trophy className="h-3 w-3" aria-hidden="true" />
            مستوى {info.level.toLocaleString("en-US")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper/95 px-2.5 py-1 text-[10.5px] font-extrabold text-ink shadow-pop-sm">
            {rank ? (
              <span dir="ltr" aria-label={`الترتيب ${rank}`}>
                #{rank.toLocaleString("en-US")}
              </span>
            ) : (
              <span dir="ltr">MISSION EDU</span>
            )}
          </span>
        </div>

        <div className={cn("flex items-end gap-3", compact ? "-mt-5" : "-mt-7")}>
          {/* الأفاتار + حلقة التقدم */}
          <span className="relative grid shrink-0 place-items-center" style={{ width: ringSize, height: ringSize }}>
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r={radius} fill="none" stroke="#F2E9D8" strokeWidth="5" />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#2447FF"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span
              className="relative grid place-items-center overflow-hidden rounded-full border-[3px] border-ink bg-paper shadow-pop-sm"
              style={{ width: avatarSize, height: avatarSize }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" width={avatarSize} height={avatarSize} className="h-full w-full object-cover" />
            </span>
            <span
              className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 rounded-full border-2 border-ink bg-lime px-2 py-0.5 text-[10px] font-extrabold leading-none text-ink"
              aria-hidden="true"
            >
              {info.progress.toLocaleString("en-US")}٪
            </span>
          </span>

          <div className="min-w-0 flex-1 pb-1">
            <p className={cn("truncate py-1 font-lalezar leading-[1.5] text-ink", compact ? "text-[18px]" : "text-[22px]")}>{name}</p>
            <p className="truncate text-[12px] font-bold text-ink/60" dir="ltr">
              @{handle}
            </p>
            <p className="mt-1 inline-flex max-w-full items-center gap-1 rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
              <Sparkles className="h-3 w-3 shrink-0 text-cobalt" aria-hidden="true" />
              <span className="truncate">{tier.title}</span>
            </p>
          </div>
        </div>

        {/* بيانات مختصرة */}
        <div className={cn("flex flex-wrap gap-1.5", compact ? "mt-3" : "mt-4")}>
          <span className="rounded-full border-2 border-ink bg-cream px-2.5 py-1 text-[11.5px] font-extrabold text-ink">{grade}</span>
          {governorate ? (
            <span className="rounded-full border-2 border-ink bg-cream px-2.5 py-1 text-[11.5px] font-extrabold text-ink">{governorate}</span>
          ) : null}
          {streakCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-vermilion px-2.5 py-1 text-[11.5px] font-extrabold text-ink">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {streakCount.toLocaleString("en-US")} يوم
            </span>
          ) : null}
        </div>

        {/* الإحصائيات */}
        <dl className={cn("grid grid-cols-3 gap-2", compact ? "mt-3" : "mt-4")}>
          <div className="rounded-[16px] border-2 border-ink bg-cream px-2 py-2.5 text-center">
            <dt className="text-[10.5px] font-extrabold text-ink/60">النقاط</dt>
            <dd className="font-lalezar text-[22px] leading-none text-ink">{points.toLocaleString("en-US")}</dd>
          </div>
          <div className="rounded-[16px] border-2 border-ink bg-cream px-2 py-2.5 text-center">
            <dt className="text-[10.5px] font-extrabold text-ink/60">الاستريك</dt>
            <dd className="font-lalezar text-[22px] leading-none text-ink">{streakCount.toLocaleString("en-US")}</dd>
          </div>
          <div className="rounded-[16px] border-2 border-ink bg-cream px-2 py-2.5 text-center">
            <dt className="text-[10.5px] font-extrabold text-ink/60">{rank ? "الترتيب" : "المستوى"}</dt>
            <dd className="font-lalezar text-[22px] leading-none text-ink" dir={rank ? "ltr" : undefined}>
              {rank ? `#${rank.toLocaleString("en-US")}` : info.level.toLocaleString("en-US")}
            </dd>
          </div>
        </dl>

        {/* شريط التقدم */}
        <div className={compact ? "mt-3" : "mt-4"}>
          <div className="flex items-center justify-between gap-2 text-[11.5px] font-extrabold text-ink/70">
            <span>{info.next === null ? "أعلى مستوى في المنصة" : `للمستوى ${(info.level + 1).toLocaleString("en-US")}`}</span>
            <span>{info.next === null ? "" : `باقي ${info.toNext.toLocaleString("en-US")} نقطة`}</span>
          </div>
          <div
            role="progressbar"
            aria-label="التقدم للمستوى التالي"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={info.progress}
            className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-ink bg-butter"
          >
            <div className={cn("h-full rounded-full transition-[width] duration-700", tier.badge)} style={{ width: `${info.progress}%` }} />
          </div>
        </div>

        {/* الشارات */}
        {badges.length > 0 ? (
          <ul className={cn("flex flex-wrap gap-1.5", compact ? "mt-2.5" : "mt-3")} aria-label="الشارات">
            {badges.slice(0, compact ? 2 : 4).map((badge) => (
              <li key={badge} className="rounded-full border-2 border-ink bg-cobalt px-2.5 py-0.5 text-[10.5px] font-extrabold text-cream">
                {badge}
              </li>
            ))}
            {badges.length > (compact ? 2 : 4) ? (
              <li className="rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 text-[10.5px] font-extrabold text-ink">
                +{(badges.length - (compact ? 2 : 4)).toLocaleString("en-US")}
              </li>
            ) : null}
          </ul>
        ) : null}

        {/* المشاركة */}
        {showShare && !compact ? (
          <div className="mt-4 border-t-2 border-dashed border-ink/15 pt-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11.5px] font-extrabold text-ink/65">شارك بطاقتك وافتخر بمستواك</p>
              <Link href="/certificate" className="text-[11.5px] font-extrabold text-cobalt underline underline-offset-4">
                شهادة إنجاز
              </Link>
            </div>
            <ShareButtons name={name} level={info.level} tier={tier.title} points={points} size="sm" />
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default PlayerCard;
