"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { GraduationCap } from "lucide-react";
import { getIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { Tone } from "@/lib/site-config";

/**
 * SystemBeams — شبكة المميزات.
 * عقدة مركزية Cobalt على خلفية Ink بحد Lime، وحواليها 6 عقد بأيقونات PNG
 * جوه مربعات ملوّنة. الأشعة (AnimatedBeam) من Cobalt إلى Vermilion في اتجاه,
 * ومن Lime إلى Cobalt في الاتجاه العكسي، والمسار الأساسي Ink بشفافية منخفضة.
 * SVG خالص (بدون WebGL أو Canvas).
 */

export type BeamNode = {
  icon: string;
  label: string;
  tone: Tone;
};

export type SystemBeamsProps = {
  nodes: readonly BeamNode[];
  centerLabel?: string;
  className?: string;
};

const NODE_POINTS = [
  { x: 148, y: 104 },
  { x: 400, y: 44 },
  { x: 652, y: 104 },
  { x: 652, y: 416 },
  { x: 400, y: 476 },
  { x: 148, y: 416 },
];

const CENTER = { x: 400, y: 260 };

const TONE_STYLE: Record<Tone, string> = {
  cobalt: "bg-cobalt text-cream",
  vermilion: "bg-vermilion text-ink",
  lime: "bg-lime text-ink",
  tangerine: "bg-tangerine text-ink",
  ink: "bg-ink text-cream",
  cream: "bg-cream text-ink",
};



export function SystemBeams({
  nodes,
  centerLabel = "MISSION EDU",
  className,
}: SystemBeamsProps) {
  const uid = useId().replace(/:/g, "");
  const reduce = useReducedMotion();

  const items = nodes.slice(0, NODE_POINTS.length);

  return (
    <div
      className={cn("relative mx-auto w-full max-w-[880px] min-h-[268px] sm:min-h-[380px]", className)}
      style={{ aspectRatio: "800 / 520" }}
    >
      {/* مسارات الأشعة */}
      <svg
        viewBox="0 0 800 520"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {items.map((node, i) => {
            const p = NODE_POINTS[i];
            const outward = i % 2 === 0;
            return (
              <linearGradient
                key={node.label}
                id={`${uid}-beam-${i}`}
                gradientUnits="userSpaceOnUse"
                x1={CENTER.x}
                y1={CENTER.y}
                x2={p.x}
                y2={p.y}
              >
                <stop offset="0%" stopColor="#2447FF" />
                <stop offset="100%" stopColor={outward ? "#FF4D2D" : "#C9FF3B"} />
              </linearGradient>
            );
          })}
        </defs>

        {items.map((node, i) => {
          const p = NODE_POINTS[i];
          const mx = (CENTER.x + p.x) / 2;
          const my = (CENTER.y + p.y) / 2;
          const dx = p.x - CENTER.x;
          const dy = p.y - CENTER.y;
          const len = Math.hypot(dx, dy) || 1;
          // نقطة تحكم عمودية على المسار عشان منحنى ناعم
          const cx = mx + (-dy / len) * 34;
          const cy = my + (dx / len) * 34;
          const d = `M${CENTER.x} ${CENTER.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p.x} ${p.y}`;
          const outward = i % 2 === 0;
          return (
            <g key={node.label}>
              <path d={d} fill="none" stroke="#110E1F" strokeWidth="2.5" opacity="0.16" />
              <path
                d={d}
                fill="none"
                stroke={`url(#${uid}-beam-${i})`}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="40 200"
                className={reduce ? undefined : outward ? "animate-beam" : "animate-beam-rev"}
                style={{ animationDelay: `${i * 0.35}s` }}
              />
            </g>
          );
        })}
      </svg>

      {/* العقد الجانبية */}
      {items.map((node, i) => {
        const p = NODE_POINTS[i];
        const Icon = getIcon(node.icon);
        return (
          <motion.div
            key={node.label}
            className="absolute flex flex-col items-center gap-1.5"
            style={{
              left: `${(p.x / 800) * 100}%`,
              top: `${(p.y / 520) * 100}%`,
              transform: "translate(-50%, -50%)",
            }}
            initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.7 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{
              type: "spring",
              stiffness: 180,
              damping: 15,
              delay: reduce ? 0 : 0.15 + i * 0.09,
            }}
          >
            <span
              className={cn(
                "grid h-11 w-11 place-items-center rounded-[14px] border-2 border-ink shadow-pop-sm sm:h-16 sm:w-16 sm:rounded-[18px] sm:shadow-pop",
                TONE_STYLE[node.tone],
              )}
            >
              <Icon className="h-5 w-5 sm:h-7 sm:w-7" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="hidden whitespace-nowrap rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-[11px] font-extrabold text-ink shadow-pop-sm sm:block">
              {node.label}
            </span>
          </motion.div>
        );
      })}

      {/* العقدة المركزية */}
      <div
        className="absolute flex flex-col items-center gap-2"
        style={{
          left: `${(CENTER.x / 800) * 100}%`,
          top: `${(CENTER.y / 520) * 100}%`,
          transform: "translate(-50%, -50%)",
        }}
      >
        <span className="relative grid h-16 w-16 place-items-center rounded-[20px] border-[3px] border-lime bg-ink shadow-pop sm:h-24 sm:w-24 sm:rounded-[26px]">
          {!reduce ? (
            <span
              className="pointer-events-none absolute inset-0 rounded-[20px] border-2 border-cobalt/60 sm:rounded-[26px]"
              style={{ animation: "sparkle 3.6s ease-in-out infinite" }}
              aria-hidden="true"
            />
          ) : null}
          <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-cobalt sm:h-16 sm:w-16 sm:rounded-[18px]">
            <GraduationCap className="h-6 w-6 text-lime sm:h-8 sm:w-8" strokeWidth={1.9} aria-hidden="true" />
          </span>
        </span>
        <span className="whitespace-nowrap rounded-full border-2 border-ink bg-lime px-3 py-1 font-lalezar text-xs text-ink shadow-pop-sm sm:text-base">
          {centerLabel}
        </span>
      </div>

      {/* نقطة لون مساعدة */}
      <span
        className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-vermilion sm:h-3 sm:w-3"
        aria-hidden="true"
      />
      <span className="sr-only">
        شبكة المنصة: {items.map((n) => n.label).join("، ")} — كلها متوصلة بحساب الطالب.
      </span>
    </div>
  );
}

export default SystemBeams;
