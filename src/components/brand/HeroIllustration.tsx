"use client";

import { useId } from "react";
import type { SVGProps } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * HeroIllustration — رسمة المنصة التعليمية (560×480).
 * Flat بتفاصيل Ink (2.5–3.5px)، لافتة Cobalt بإطار Lime متحرك،
 * لمعة على الشاشة، عناصر بتتساقط في صندوق النقاط، عملات بتصعد، Sparkles،
 * وبطاقتين (شرح / طلب مساعدة) بتتأرجح. الظهور تدريجي بـ Motion Spring.
 */

export type HeroIllustrationProps = SVGProps<SVGSVGElement> & {
  className?: string;
};

const INK = "#110E1F";
const CREAM = "#FAF6EE";
const BUTTER = "#F2E9D8";
const COBALT = "#2447FF";
const COBALT_DARK = "#1834D6";
const VERMILION = "#FF4D2D";
const LIME = "#C9FF3B";
const TANGERINE = "#FF9F1C";
const PAPER = "#FFFFFF";

function Sparkle({
  x,
  y,
  s = 1,
  fill = LIME,
  delay = 0,
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
  delay?: number;
}) {
  return (
    <g
      className="animate-sparkle"
      style={{
        transformBox: "fill-box",
        transformOrigin: "center",
        animationDelay: `${delay}s`,
      }}
    >
      <path
        transform={`translate(${x} ${y}) scale(${s})`}
        d="M0 -13 L3.4 -3.4 L13 0 L3.4 3.4 L0 13 L-3.4 3.4 L-13 0 L-3.4 -3.4 Z"
        fill={fill}
        stroke={INK}
        strokeWidth={2.2 / s}
        strokeLinejoin="round"
      />
    </g>
  );
}

export function HeroIllustration({ className, ...rest }: HeroIllustrationProps) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  const reveal = (delay: number) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 26, scale: 0.94 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, margin: "-60px" as const },
    transition: reduce
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 118, damping: 16, mass: 0.9, delay },
    style: { transformBox: "fill-box" as const, transformOrigin: "center" as const },
  });

  return (
    <svg
      viewBox="0 0 560 480"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="رسم توضيحي لمنصة مِشِن إيدو: شاشة شرح فيها فيديو يوتيوب، لافتة المنصة، طالب شايل هاتفه، بطاقتين لشرح وطلب مساعدة، وصندوق نقاط بتصعد منه النقاط"
      focusable="false"
      {...rest}
    >
      <defs>
        <clipPath id={`${uid}-thumb`}>
          <rect x="198" y="170" width="126" height="84" rx="12" />
        </clipPath>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={COBALT} />
          <stop offset="100%" stopColor={COBALT_DARK} />
        </linearGradient>
      </defs>

      {/* هالات خفيفة جداً */}
      <g aria-hidden="true">
        <circle cx="452" cy="118" r="96" fill={COBALT} opacity="0.07" />
        <circle cx="86" cy="392" r="74" fill={VERMILION} opacity="0.07" />
        <circle cx="300" cy="250" r="150" fill={LIME} opacity="0.1" />
      </g>

      {/* ======== اللافتة ======== */}
      <motion.g {...reveal(0.05)}>
        <g transform="rotate(-2 313 64)">
          <rect x="216" y="44" width="210" height="56" rx="18" fill={INK} />
          <rect
            x="208"
            y="36"
            width="210"
            height="56"
            rx="18"
            fill={COBALT}
            stroke={INK}
            strokeWidth="3.5"
          />
          <rect
            x="216"
            y="44"
            width="194"
            height="40"
            rx="12"
            fill="none"
            stroke={LIME}
            strokeWidth="2.8"
            strokeDasharray="16 8"
            className="animate-dash"
          />
          <text
            x="313"
            y="73"
            textAnchor="middle"
            fill={CREAM}
            style={{ fontFamily: "var(--font-lalezar)", fontSize: 26, letterSpacing: 1.1 }}
          >
            MISSION EDU
          </text>
          <circle cx="222" cy="92" r="4.5" fill={LIME} stroke={INK} strokeWidth="2" />
          <circle cx="404" cy="92" r="4.5" fill={VERMILION} stroke={INK} strokeWidth="2" />
        </g>
      </motion.g>

      {/* ======== الشاشة الرئيسية ======== */}
      <motion.g {...reveal(0.15)}>
        <rect x="178" y="112" width="300" height="214" rx="26" fill={INK} />
        <rect
          x="170"
          y="104"
          width="300"
          height="214"
          rx="26"
          fill={CREAM}
          stroke={INK}
          strokeWidth="3.5"
        />
        {/* شريط النافذة */}
        <path
          d="M170 130a26 26 0 0 1 26-26h248a26 26 0 0 1 26 26v16H170z"
          fill={BUTTER}
          stroke={INK}
          strokeWidth="3"
        />
        <circle cx="192" cy="125" r="5.4" fill={VERMILION} stroke={INK} strokeWidth="2" />
        <circle cx="212" cy="125" r="5.4" fill={TANGERINE} stroke={INK} strokeWidth="2" />
        <circle cx="232" cy="125" r="5.4" fill={LIME} stroke={INK} strokeWidth="2" />
        <text
          x="452"
          y="130"
          textAnchor="end"
          fill={INK}
          opacity="0.6"
          style={{ fontFamily: "var(--font-alexandria)", fontSize: 11, fontWeight: 700 }}
        >
          لوحة الطلاب · مباشر
        </text>

        {/* داخل الشاشة */}
        <rect
          x="186"
          y="158"
          width="268"
          height="146"
          rx="14"
          fill={PAPER}
          stroke={INK}
          strokeWidth="2.5"
        />

        {/* مشغّل الفيديو */}
        <rect
          x="198"
          y="170"
          width="126"
          height="84"
          rx="12"
          fill={`url(#${uid}-glass)`}
          stroke={INK}
          strokeWidth="2.5"
        />
        <path
          d="M252 198l26 14-26 14z"
          fill={CREAM}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* لمعة على الزجاج */}
        <g clipPath={`url(#${uid}-thumb)`} aria-hidden="true">
          <rect
            className="animate-shine"
            x="198"
            y="170"
            width="34"
            height="84"
            fill={PAPER}
            opacity="0.28"
          />
        </g>
        <rect
          x="206"
          y="238"
          width="44"
          height="12"
          rx="6"
          fill={INK}
          opacity="0.75"
        />
        <text
          x="228"
          y="247.5"
          textAnchor="middle"
          fill={LIME}
          style={{ fontFamily: "var(--font-alexandria)", fontSize: 8.5, fontWeight: 700 }}
        >
          ١٢:٤٠
        </text>

        {/* تفاصيل الشرح */}
        <rect x="336" y="176" width="104" height="11" rx="5.5" fill={INK} opacity="0.85" />
        <rect x="336" y="196" width="78" height="11" rx="5.5" fill={INK} opacity="0.28" />
        <rect x="336" y="216" width="92" height="11" rx="5.5" fill={INK} opacity="0.28" />
        <rect
          x="336"
          y="236"
          width="66"
          height="18"
          rx="9"
          fill={LIME}
          stroke={INK}
          strokeWidth="2"
        />
        <text
          x="369"
          y="249"
          textAnchor="middle"
          fill={INK}
          style={{ fontFamily: "var(--font-alexandria)", fontSize: 10, fontWeight: 800 }}
        >
          ملخص سريع
        </text>

        {/* شريط التقدم */}
        <rect
          x="198"
          y="266"
          width="244"
          height="14"
          rx="7"
          fill={BUTTER}
          stroke={INK}
          strokeWidth="2.2"
        />
        <rect x="202" y="270" width="152" height="6" rx="3" fill={LIME} />
        <circle cx="354" cy="273" r="7" fill={VERMILION} stroke={INK} strokeWidth="2" />

        {/* فقاعة تعليق */}
        <rect
          x="198"
          y="286"
          width="112"
          height="14"
          rx="7"
          fill={CREAM}
          stroke={INK}
          strokeWidth="2"
        />
        <text
          x="254"
          y="296.5"
          textAnchor="middle"
          fill={INK}
          style={{ fontFamily: "var(--font-alexandria)", fontSize: 9, fontWeight: 700 }}
        >
          +١٢٤ طالب شافوا الشرح
        </text>
      </motion.g>

      {/* ======== قاعدة الشاشة ======== */}
      <motion.g {...reveal(0.25)}>
        <rect
          x="296"
          y="318"
          width="44"
          height="34"
          rx="6"
          fill={BUTTER}
          stroke={INK}
          strokeWidth="3"
        />
        <rect
          x="250"
          y="348"
          width="136"
          height="18"
          rx="9"
          fill={COBALT}
          stroke={INK}
          strokeWidth="3"
        />
      </motion.g>

      {/* ======== المكتب ======== */}
      <motion.g {...reveal(0.3)}>
        <rect x="52" y="414" width="456" height="8" rx="4" fill={INK} opacity="0.14" />
        <rect
          x="40"
          y="396"
          width="480"
          height="18"
          rx="9"
          fill={BUTTER}
          stroke={INK}
          strokeWidth="3"
        />
      </motion.g>

      {/* ======== الطالب ======== */}
      <motion.g {...reveal(0.35)}>
        <ellipse cx="100" cy="404" rx="54" ry="8" fill={INK} opacity="0.14" />
        {/* الرجلين */}
        <rect x="78" y="348" width="18" height="54" rx="9" fill={INK} />
        <rect x="102" y="348" width="18" height="54" rx="9" fill={INK} />
        {/* الجسم */}
        <rect
          x="58"
          y="278"
          width="82"
          height="88"
          rx="26"
          fill={COBALT}
          stroke={INK}
          strokeWidth="3.2"
        />
        <path d="M84 284q15 15 30 0" fill="none" stroke={INK} strokeWidth="2.4" />
        <rect x="72" y="316" width="54" height="10" rx="5" fill={CREAM} opacity="0.55" />
        {/* دراع الشمال */}
        <rect
          x="42"
          y="298"
          width="18"
          height="54"
          rx="9"
          fill={COBALT}
          stroke={INK}
          strokeWidth="3"
        />
        {/* دراع اليمين ماسك الموبايل */}
        <rect
          x="136"
          y="292"
          width="18"
          height="46"
          rx="9"
          fill={COBALT}
          stroke={INK}
          strokeWidth="3"
        />
        <rect
          x="142"
          y="262"
          width="36"
          height="54"
          rx="9"
          fill={BUTTER}
          stroke={INK}
          strokeWidth="3"
        />
        <rect x="148" y="269" width="24" height="36" rx="5" fill={COBALT} />
        <path d="M156 279l11 8-11 8z" fill={CREAM} />
        {/* الراس */}
        <circle cx="99" cy="246" r="31" fill={BUTTER} stroke={INK} strokeWidth="3.2" />
        <path d="M68 246a31 31 0 0 1 62 0z" fill={INK} />
        <circle cx="89" cy="254" r="3.1" fill={INK} />
        <circle cx="109" cy="254" r="3.1" fill={INK} />
        <path
          d="M89 265q10 9 20 0"
          fill="none"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* قبعة التخرج */}
        <path
          d="M99 204l42 17-42 17-42-17z"
          fill={INK}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M134 224v20" stroke={LIME} strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="134" cy="248" r="5" fill={LIME} stroke={INK} strokeWidth="2" />
      </motion.g>

      {/* ======== بطاقة شرح (يمين) ======== */}
      <motion.g {...reveal(0.45)}>
        <g transform="rotate(4 489 180)">
          <g
            className={reduce ? undefined : "animate-swing"}
            style={{ transformBox: "fill-box", transformOrigin: "top center" }}
          >
            <rect x="436" y="152" width="118" height="78" rx="16" fill={INK} />
            <rect
              x="430"
              y="144"
              width="118"
              height="78"
              rx="16"
              fill={PAPER}
              stroke={INK}
              strokeWidth="3"
            />
            <circle cx="453" cy="167" r="13" fill={VERMILION} stroke={INK} strokeWidth="2.4" />
            <path d="M449 161l11 6-11 6z" fill={CREAM} />
            <rect x="474" y="160" width="62" height="8" rx="4" fill={INK} opacity="0.85" />
            <rect x="474" y="174" width="42" height="8" rx="4" fill={INK} opacity="0.3" />
            <rect
              x="442"
              y="190"
              width="66"
              height="20"
              rx="10"
              fill={LIME}
              stroke={INK}
              strokeWidth="2"
            />
            <text
              x="475"
              y="204"
              textAnchor="middle"
              fill={INK}
              style={{
                fontFamily: "var(--font-alexandria)",
                fontSize: 10.5,
                fontWeight: 800,
              }}
            >
              شرح · رياضة
            </text>
          </g>
        </g>
      </motion.g>

      {/* ======== بطاقة طلب مساعدة (شمال) ======== */}
      <motion.g {...reveal(0.55)}>
        <g transform="rotate(-4 84 322)">
          <g
            className={reduce ? undefined : "animate-swing-slow"}
            style={{ transformBox: "fill-box", transformOrigin: "top center" }}
          >
            <rect x="24" y="292" width="134" height="76" rx="16" fill={INK} />
            <rect
              x="18"
              y="284"
              width="134"
              height="76"
              rx="16"
              fill={LIME}
              stroke={INK}
              strokeWidth="3"
            />
            <circle cx="45" cy="310" r="13" fill={VERMILION} stroke={INK} strokeWidth="2.4" />
            <text
              x="45"
              y="316"
              textAnchor="middle"
              fill={INK}
              style={{ fontFamily: "var(--font-lalezar)", fontSize: 16 }}
            >
              ؟
            </text>
            <rect x="66" y="302" width="72" height="8" rx="4" fill={INK} opacity="0.85" />
            <rect x="66" y="316" width="50" height="8" rx="4" fill={INK} opacity="0.32" />
            <rect x="30" y="332" width="88" height="20" rx="10" fill={INK} />
            <text
              x="74"
              y="346"
              textAnchor="middle"
              fill={CREAM}
              style={{
                fontFamily: "var(--font-alexandria)",
                fontSize: 10.5,
                fontWeight: 700,
              }}
            >
              طلب مساعدة
            </text>
          </g>
        </g>
      </motion.g>

      {/* ======== صندوق النقاط + عناصر بتتساقط ======== */}
      <motion.g {...reveal(0.65)}>
        <rect x="382" y="356" width="112" height="44" rx="12" fill={INK} />
        <rect
          x="376"
          y="350"
          width="112"
          height="44"
          rx="12"
          fill={VERMILION}
          stroke={INK}
          strokeWidth="3"
        />
        <rect x="386" y="358" width="92" height="10" rx="5" fill={CREAM} opacity="0.5" />
        <text
          x="432"
          y="386"
          textAnchor="middle"
          fill={CREAM}
          style={{ fontFamily: "var(--font-alexandria)", fontSize: 11, fontWeight: 800 }}
        >
          صندوق النقاط
        </text>

        {/* عناصر بتتساقط جوه الصندوق */}
        <g aria-hidden="true">
          {[
            { x: 396, d: 0, c: CREAM },
            { x: 424, d: 0.9, c: LIME },
            { x: 452, d: 1.8, c: TANGERINE },
          ].map((it) => (
            <g
              key={it.x}
              className={reduce ? undefined : "animate-drop"}
              style={{ animationDelay: `${it.d}s`, transformBox: "fill-box" }}
            >
              <rect
                x={it.x}
                y="300"
                width="24"
                height="18"
                rx="4"
                fill={it.c}
                stroke={INK}
                strokeWidth="2.2"
              />
              <path
                d={`M${it.x + 8} 300v18`}
                stroke={INK}
                strokeWidth="2"
                opacity="0.6"
              />
            </g>
          ))}
        </g>

        {/* نقاط بتصعد */}
        <g aria-hidden="true">
          {[
            { x: 196, y: 372, d: 0, t: "+١٠" },
            { x: 226, y: 356, d: 1.4, t: "+٥" },
            { x: 168, y: 358, d: 2.6, t: "+٢٠" },
          ].map((c) => (
            <g
              key={`${c.x}-${c.d}`}
              className={reduce ? undefined : "animate-rise"}
              style={{ animationDelay: `${c.d}s`, transformBox: "fill-box" }}
            >
              <circle cx={c.x} cy={c.y} r="13" fill={LIME} stroke={INK} strokeWidth="2.4" />
              <text
                x={c.x}
                y={c.y + 4}
                textAnchor="middle"
                fill={INK}
                style={{
                  fontFamily: "var(--font-alexandria)",
                  fontSize: 9.5,
                  fontWeight: 800,
                }}
              >
                {c.t}
              </text>
            </g>
          ))}
        </g>
      </motion.g>

      {/* ======== Sparkles ======== */}
      <g aria-hidden="true">
        <Sparkle x={52} y={176} s={1.05} fill={LIME} delay={0} />
        <Sparkle x={516} y={262} s={0.85} fill={VERMILION} delay={0.7} />
        <Sparkle x={176} y={62} s={0.7} fill={TANGERINE} delay={1.3} />
        <Sparkle x={452} y={94} s={0.6} fill={COBALT} delay={1.9} />
        <Sparkle x={330} y={444} s={0.75} fill={LIME} delay={2.4} />
      </g>
    </svg>
  );
}

export default HeroIllustration;
