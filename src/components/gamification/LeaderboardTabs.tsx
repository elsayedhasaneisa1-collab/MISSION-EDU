"use client";

import { useState } from "react";
import { Leaderboard, type LeaderboardEntry } from "@/components/gamification/Leaderboard";
import { cn } from "@/lib/utils";

/** تبديل بين ترتيب كل الأوقات وترتيب آخر 7 أيام (ميزة تحفيزية للطلاب الجدد). */
export function LeaderboardTabs({ allTime, weekly }: { allTime: LeaderboardEntry[]; weekly: LeaderboardEntry[] }) {
  const [tab, setTab] = useState<"all" | "weekly">("all");

  return (
    <div>
      <div className="mb-3 inline-flex rounded-full border-2 border-ink bg-paper p-1 shadow-pop-sm" role="tablist" aria-label="ترتيب المتصدرين">
        {(
          [
            { id: "all", label: "كل الأوقات" },
            { id: "weekly", label: "آخر 7 أيام" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "min-h-[40px] rounded-full px-4 text-[12.5px] font-extrabold transition-colors",
              tab === item.id ? "bg-ink text-lime" : "text-ink/70 hover:bg-butter",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === "all" ? (
        <Leaderboard rows={allTime} metric="points" />
      ) : (
        <Leaderboard rows={weekly} title="أوائل آخر 7 أيام" metric="weekly" />
      )}
    </div>
  );
}

export default LeaderboardTabs;
