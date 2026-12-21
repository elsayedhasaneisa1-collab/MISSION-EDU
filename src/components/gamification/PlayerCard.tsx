import { Flame } from "lucide-react";
import { avatarSrc, levelInfo } from "@/lib/gamification";
import { cn } from "@/lib/utils";

/** بطاقة اللاعب: الأفاتار + الاسم + المستوى + النقاط + الاستريك + شريط التقدم. */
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
      aria-label={`بطاقة ${name}، ${tier.title}، مستوى ${info.level}`}
      className={cn("relative overflow-hidden rounded-card border-[3px] bg-paper shadow-pop", tier.frame, className)}
    >
      <div className={cn("relative h-16", tier.badge)} aria-hidden="true">
        <span className="absolute inset-0 opacity-25 [background-image:radial-gradient(currentColor_1.4px,transparent_1.5px)] [background-size:16px_16px] text-ink" />
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-start gap-3">
          <span className={cn("-mt-10 grid h-20 w-20 shrink-0 place-items-center rounded-full border-[3px] bg-paper shadow-pop-sm", tier.frame)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" width={72} height={72} className="h-[72px] w-[72px] rounded-full" />
          </span>
          <div className="min-w-0 flex-1 pt-2">
            <p className="truncate font-lalezar text-[20px] leading-tight text-ink">{name}</p>
            <p className="truncate text-[12px] font-bold text-ink/65" dir="ltr">@{handle}</p>
          </div>
          {rank ? (
            <span className="mt-2 shrink-0 rounded-full border-2 border-ink bg-lime px-2.5 py-1 font-lalezar text-[14px] text-ink" aria-label={`الترتيب ${rank}`}>
              #{rank}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className={cn("rounded-full border-2 border-ink px-3 py-1 text-[12px] font-extrabold", tier.badge, tier.text)}>
            {tier.title} · مستوى {info.level}
          </span>
          <span className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-[12px] font-extrabold text-ink">{grade}</span>
          {governorate ? (
            <span className="rounded-full border-2 border-ink bg-paper px-3 py-1 text-[12px] font-extrabold text-ink">{governorate}</span>
          ) : null}
          {streakCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-tangerine px-3 py-1 text-[12px] font-extrabold text-ink">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              استريك {streakCount} يوم
            </span>
          ) : null}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-[12px] font-extrabold text-ink">
            <span>{points.toLocaleString("en-US")} نقطة</span>
            <span className="text-ink/65">
              {info.next === null ? "أعلى مستوى" : `باقي ${info.toNext.toLocaleString("en-US")} للمستوى ${info.level + 1}`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="التقدم للمستوى التالي"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={info.progress}
            className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-ink bg-butter"
          >
            <div className={cn("h-full rounded-full transition-[width] duration-500", tier.badge)} style={{ width: `${info.progress}%` }} />
          </div>
        </div>
      </div>
    </article>
  );
}

export default PlayerCard;
