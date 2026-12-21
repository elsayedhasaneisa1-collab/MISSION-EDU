"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Marquee — شريط متحرك (34s / 48s) بيقف لما الماوس فوقه (pauseOnHover).
 * المحتوى بيتكرر مرتين جوه Track واحد، والتحريك translateX(0 → 50%)
 * من عرض الـ Track (يعني عرض نسخة واحدة بالظبط) فالحركة seamless في RTL.
 */
export function Marquee({
  children,
  speed = "normal",
  className,
  itemClassName,
  reverse = false,
  pauseOnHover = true,
}: {
  children: ReactNode[];
  speed?: "slow" | "normal";
  className?: string;
  itemClassName?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
}) {
  const reduce = useReducedMotion();
  const animClass = reduce ? "" : speed === "slow" ? "animate-marquee-slow" : "animate-marquee";

  const row = (key: string, ariaHidden: boolean) => (
    <div
      key={key}
      aria-hidden={ariaHidden}
      className={cn("flex w-max shrink-0 items-stretch", itemClassName)}
    >
      {children.map((child, i) => (
        <div key={`${key}-${i}`} className="flex shrink-0 items-center">
          {child}
        </div>
      ))}
    </div>
  );

  return (
    <div className={cn("group relative w-full overflow-hidden", className)}>
      <div
        className={cn(
          "flex w-max will-change-transform",
          animClass,
          pauseOnHover && "group-hover:[animation-play-state:paused]",
        )}
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        {row("a", false)}
        {row("b", true)}
      </div>
    </div>
  );
}

export default Marquee;
