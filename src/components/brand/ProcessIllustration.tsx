"use client";

import type { SVGProps } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * ProcessIllustration — رسمة العملية (640×230).
 * بما إن النشاط منصة تعليمية (مش توصيل طلبات)، الرسمة بتوضح «رحلة الشرح»:
 * عربة MISSION EDU (كابينة Vermilion + صندوق Cobalt + شعار Lime) بتوصّل
 * كروت الشروح للطلاب، على طريق Ink بخط Lime متحرك، والعجلات بتلف،
 * والسحب بتمر ببطء، ومن علامة «ابدأ» لعلامة «افهم».
 */

export type ProcessIllustrationProps = SVGProps<SVGSVGElement> & {
  className?: string;
  startLabel?: string;
  endLabel?: string;
  brandLabel?: string;
};

const INK = "#110E1F";
const CREAM = "#FAF6EE";
const BUTTER = "#F2E9D8";
const COBALT = "#2447FF";
const VERMILION = "#FF4D2D";
const LIME = "#C9FF3B";
const TANGERINE = "#FF9F1C";
const PAPER = "#FFFFFF";

function Cloud({ y, delay, duration, scale = 1 }: { y: number; delay: number; duration: number; scale?: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g className="animate-cloud" style={{ animationDelay: `${delay}s`, animationDuration: `${duration}s` }}>
        <g transform={`scale(${scale})`} opacity="0.95">
          <path
            d="M6 26a13 13 0 0 1 6-24 16 16 0 0 1 30-3 12 12 0 0 1 15 12 11 11 0 0 1-3 15z"
            fill={PAPER}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  );
}

export function ProcessIllustration({
  className,
  startLabel = "ابدأ",
  endLabel = "افهم",
  brandLabel = "MISSION",
  ...rest
}: ProcessIllustrationProps) {
  const reduce = useReducedMotion();
  const loops = (name: string) => (reduce ? undefined : name);

  return (
    <svg
      viewBox="0 0 640 230"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="رسم توضيحي لرحلة الشرح على منصة مِشِن إيدو: عربة تحمل كروت الشروح والفيديوهات تتحرك على طريق من علامة ابدأ إلى علامة افهم"
      focusable="false"
      {...rest}
    >
      {/* سحب بتمر ببطء */}
      <g aria-hidden="true">
        <Cloud y={18} delay={-4} duration={26} scale={0.9} />
        <Cloud y={56} delay={-16} duration={34} scale={0.62} />
      </g>

      {/* الطريق */}
      <g>
        <rect x="0" y="178" width="640" height="22" rx="11" fill={INK} />
        <path
          d="M10 189H630"
          stroke={LIME}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="20 10"
          className={loops("animate-dash")}
        />
      </g>

      {/* علامة البداية */}
      <g>
        <rect x="58" y="140" width="7" height="40" rx="3.5" fill={INK} />
        <rect x="22" y="106" width="80" height="36" rx="12" fill={INK} />
        <rect
          x="18"
          y="102"
          width="80"
          height="36"
          rx="12"
          fill={LIME}
          stroke={INK}
          strokeWidth="2.8"
        />
        <text
          x="58"
          y="126"
          textAnchor="middle"
          fill={INK}
          style={{ fontFamily: "var(--font-alexandria)", fontSize: 15, fontWeight: 800 }}
        >
          {startLabel}
        </text>
      </g>

      {/* علامة النهاية */}
      <g>
        <rect x="576" y="140" width="7" height="40" rx="3.5" fill={INK} />
        <rect x="540" y="106" width="80" height="36" rx="12" fill={INK} />
        <rect
          x="536"
          y="102"
          width="80"
          height="36"
          rx="12"
          fill={VERMILION}
          stroke={INK}
          strokeWidth="2.8"
        />
        <text
          x="576"
          y="126"
          textAnchor="middle"
          fill={INK}
          style={{ fontFamily: "var(--font-alexandria)", fontSize: 15, fontWeight: 800 }}
        >
          {endLabel}
        </text>
      </g>

      {/* خطوط سرعة */}
      <g aria-hidden="true" strokeLinecap="round">
        <path d="M104 118h46" stroke={INK} strokeWidth="4" opacity="0.28" />
        <path d="M86 138h56" stroke={COBALT} strokeWidth="4" opacity="0.55" />
        <path d="M112 158h40" stroke={INK} strokeWidth="4" opacity="0.28" />
      </g>

      {/* ======== العربة ======== */}
      <g>
        <ellipse cx="304" cy="198" rx="142" ry="9" fill={INK} opacity="0.16" />

        {/* كتب/دروس فوق الصندوق */}
        <g className={loops("animate-float")} style={{ transformBox: "fill-box" }}>
          <g transform="rotate(-8 214 72)">
            <rect x="192" y="58" width="46" height="28" rx="6" fill={CREAM} stroke={INK} strokeWidth="2.6" />
            <path d="M204 58v28" stroke={INK} strokeWidth="2" opacity="0.55" />
          </g>
        </g>
        <g className={loops("animate-float-slow")} style={{ transformBox: "fill-box" }}>
          <g transform="rotate(6 268 66)">
            <rect x="246" y="52" width="46" height="28" rx="6" fill={LIME} stroke={INK} strokeWidth="2.6" />
            <path d="M258 52v28" stroke={INK} strokeWidth="2" opacity="0.55" />
          </g>
        </g>
        <g className={loops("animate-float")} style={{ transformBox: "fill-box", animationDelay: "-1.6s" }}>
          <g transform="rotate(-4 322 74)">
            <rect x="300" y="60" width="46" height="28" rx="6" fill={TANGERINE} stroke={INK} strokeWidth="2.6" />
            <path d="M312 60v28" stroke={INK} strokeWidth="2" opacity="0.55" />
          </g>
        </g>

        {/* جسم العربة (اهتزاز خفيف) */}
        <g className={loops("animate-drive")} style={{ transformBox: "fill-box" }}>
          {/* صندوق الشروح */}
          <rect x="170" y="86" width="212" height="92" rx="20" fill={INK} opacity="0.9" transform="translate(6 6)" />
          <rect
            x="170"
            y="86"
            width="212"
            height="92"
            rx="20"
            fill={COBALT}
            stroke={INK}
            strokeWidth="3.5"
          />
          <rect
            x="186"
            y="100"
            width="180"
            height="64"
            rx="13"
            fill="none"
            stroke={CREAM}
            strokeWidth="2.4"
            opacity="0.32"
          />
          {/* الشعار */}
          <rect
            x="196"
            y="104"
            width="104"
            height="34"
            rx="12"
            fill={LIME}
            stroke={INK}
            strokeWidth="2.6"
          />
          <text
            x="248"
            y="128"
            textAnchor="middle"
            fill={INK}
            style={{ fontFamily: "var(--font-lalezar)", fontSize: 17, letterSpacing: 0.6 }}
          >
            {brandLabel}
          </text>
          {/* قبعة تخرج صغيرة على جانب الصندوق */}
          <g transform="translate(318 104)">
            <path d="M18 0l20 8-20 8-20-8z" fill={CREAM} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M8 12v8c0 5 20 5 20 0v-8" fill="none" stroke={CREAM} strokeWidth="2.4" />
            <circle cx="36" cy="20" r="3.4" fill={VERMILION} stroke={INK} strokeWidth="1.8" />
          </g>

          {/* الكابينة */}
          <path
            d="M382 108h32a20 20 0 0 1 16 8l30 40a16 16 0 0 1 4 10v12H382z"
            fill={INK}
            transform="translate(6 6)"
            opacity="0.9"
          />
          <path
            d="M382 108h32a20 20 0 0 1 16 8l30 40a16 16 0 0 1 4 10v12H382z"
            fill={VERMILION}
            stroke={INK}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect
            x="392"
            y="118"
            width="42"
            height="30"
            rx="9"
            fill={CREAM}
            stroke={INK}
            strokeWidth="3"
          />
          <path d="M398 144l24-22" stroke={PAPER} strokeWidth="4" opacity="0.85" strokeLinecap="round" />
          <circle cx="458" cy="162" r="7" fill={TANGERINE} stroke={INK} strokeWidth="2.4" />
          <rect x="446" y="170" width="22" height="10" rx="5" fill={INK} />
        </g>

        {/* العجلات */}
        {[228, 410].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="178" r="25" fill={INK} />
            <circle cx={cx} cy="178" r="11" fill={BUTTER} stroke={INK} strokeWidth="3" />
            <g
              className={loops("animate-wheel")}
              style={{ transformOrigin: `${cx}px 178px` }}
            >
              {[0, 120, 240].map((a) => (
                <path
                  key={a}
                  d={`M${cx} ${178 - 5} L${cx} ${178 - 10}`}
                  transform={`rotate(${a} ${cx} 178)`}
                  stroke={VERMILION}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
              ))}
            </g>
            <circle cx={cx} cy="178" r="3.4" fill={INK} />
          </g>
        ))}
      </g>

      {/* كارت شرح طاير بيوصل للطالب */}
      <g>
        <path
          d="M470 112c22-6 30-14 40-24"
          fill="none"
          stroke={COBALT}
          strokeWidth="2.8"
          strokeDasharray="8 6"
          strokeLinecap="round"
          className={loops("animate-dash")}
        />
        <g className={loops("animate-float-slow")} style={{ transformBox: "fill-box" }}>
          <rect x="514" y="56" width="104" height="68" rx="14" fill={INK} />
          <rect
            x="508"
            y="50"
            width="104"
            height="68"
            rx="14"
            fill={PAPER}
            stroke={INK}
            strokeWidth="3"
          />
          <circle cx="530" cy="72" r="12" fill={VERMILION} stroke={INK} strokeWidth="2.4" />
          <path d="M526 66l11 6-11 6z" fill={CREAM} />
          <rect x="550" y="66" width="52" height="8" rx="4" fill={INK} opacity="0.85" />
          <rect x="550" y="80" width="34" height="8" rx="4" fill={INK} opacity="0.3" />
          <rect
            x="520"
            y="96"
            width="62"
            height="16"
            rx="8"
            fill={LIME}
            stroke={INK}
            strokeWidth="2"
          />
          <text
            x="551"
            y="107.5"
            textAnchor="middle"
            fill={INK}
            style={{ fontFamily: "var(--font-alexandria)", fontSize: 9.5, fontWeight: 800 }}
          >
            فيديو + ملخص
          </text>
        </g>
      </g>
    </svg>
  );
}

export default ProcessIllustration;
