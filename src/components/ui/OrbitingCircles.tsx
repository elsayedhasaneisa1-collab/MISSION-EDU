"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * OrbitingCircles — دائرتان بتلفّ حوالين عنصر في اتجاهين مختلفين (22s و 30s).
 * حركة transform فقط، وبتقف مع prefers-reduced-motion.
 */
export function OrbitingCircles({
  children,
  className,
  size = 320,
  itemsA,
  itemsB,
}: {
  children?: ReactNode;
  className?: string;
  size?: number;
  itemsA?: ReactNode[];
  itemsB?: ReactNode[];
}) {
  const reduce = useReducedMotion();

  const ring = (
    items: ReactNode[] | undefined,
    anim: string,
    ringSize: number,
    key: string,
  ) => {
    if (!items || items.length === 0) return null;
    return (
      <div
        key={key}
        className={cn("pointer-events-none absolute inset-0 grid place-items-center", !reduce && anim)}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        {items.map((item, i) => {
          const angle = (360 / items.length) * i;
          return (
            <span
              key={i}
              className="absolute left-1/2 top-1/2"
              style={{
                transform: `rotate(${angle}deg) translateY(-${ringSize / 2}px) rotate(-${angle}deg) translate(-50%, -50%)`,
              }}
            >
              {item}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className={cn("relative grid place-items-center", className)}
      style={{ width: size, height: size }}
    >
      {ring(itemsA, "animate-orbit-a", size, "orbit-a")}
      {ring(itemsB, "animate-orbit-b", size * 0.74, "orbit-b")}
      <div className="relative z-10 grid place-items-center">{children}</div>
    </div>
  );
}

export default OrbitingCircles;
