import { Flame, Trophy } from "lucide-react";
import { avatarSrc, levelInfo } from "@/lib/gamification";
import { cn } from "@/lib/utils";

export type LeaderboardEntry = {
  id: string;
  name: string;
  handle: string;
  grade: string;
  gender?: string | null;
  governorate?: string | null;
  avatarKey?: string | null;
  points: number;
  streakCount?: number;
  weekly?: number;
};

const RANK_STYLE = ["bg-lime text-ink", "bg-tangerine text-ink", "bg-vermilion text-ink"];

/** قسم أوائل المنصة (أول 10 حسب النقاط) */
export function Leaderboard({
  rows,
  title = "أوائل المنصة",
  compact = false,
  metric = "points",
}: {
  rows: LeaderboardEntry[];
  title?: string;
  compact?: boolean;
  metric?: "points" | "weekly";
}) {
  return (
    <section aria-labelledby="leaderboard-title" className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop">
      <h2 id="leaderboard-title" className="flex items-center gap-2 font-lalezar text-[20px] text-ink">
        <Trophy className="h-5 w-5 text-vermilion" aria-hidden="true" />
        {title}
      </h2>

      {rows.length === 0 ? (
        <p className="mt-3 rounded-btn border-2 border-dashed border-ink/30 bg-cream p-4 text-center text-[13px] font-bold text-ink/65">
          لسه مفيش ترتيب.. ابدأ ادخل يومياً واكسب نقاط.
        </p>
      ) : (
        <ol className="mt-3 flex flex-col gap-2">
          {rows.map((row, i) => {
            const info = levelInfo(row.points);
            const shown = metric === "weekly" ? (row.weekly ?? 0) : row.points;
            return (
              <li key={row.id} className="flex min-w-0 items-center gap-2.5 rounded-btn border-2 border-ink/15 bg-cream p-2">
                <span
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink font-lalezar text-[13px]",
                    RANK_STYLE[i] ?? "bg-butter text-ink",
                  )}
                  aria-label={`المركز ${i + 1}`}
                >
                  {(i + 1).toLocaleString("en-US")}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={avatarSrc(row.avatarKey, row.gender)} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-full border-2 border-ink bg-paper" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-extrabold text-ink">{row.name}</span>
                  <span className="block truncate text-[11px] font-bold text-ink/65">
                    {info.tier.title} · مستوى {info.level}
                    {!compact && row.governorate ? ` · ${row.governorate}` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-left">
                  <span className="block font-lalezar text-[15px] leading-none text-cobalt">{shown.toLocaleString("en-US")}</span>
                  {row.streakCount && row.streakCount > 0 ? (
                    <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-extrabold text-ink/70">
                      <Flame className="h-3 w-3 text-vermilion" aria-hidden="true" />
                      {row.streakCount}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export default Leaderboard;
