import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * BrandMark — شعار MISSION EDU.
 * الفكرة: «بورتال مِشِن» (لوحة Cobalt) جواها قبعة تخرج + سهم صعود (الرسالة/الهدف)،
 * مع شرارة Acid Lime. بيشتغل على Cream وعلى Ink، وبيصغر لحد 32px من غير ما يضيع.
 */

export type BrandTone = "cobalt" | "cream" | "ink" | "lime";

const TONES: Record<
  BrandTone,
  { plate: string; glyph: string; accent: string; stroke: string }
> = {
  cobalt: { plate: "#2447FF", glyph: "#FAF6EE", accent: "#C9FF3B", stroke: "#110E1F" },
  cream: { plate: "#FAF6EE", glyph: "#2447FF", accent: "#FF4D2D", stroke: "#110E1F" },
  ink: { plate: "#110E1F", glyph: "#C9FF3B", accent: "#2447FF", stroke: "#FAF6EE" },
  lime: { plate: "#C9FF3B", glyph: "#110E1F", accent: "#2447FF", stroke: "#110E1F" },
};

export type BrandMarkProps = SVGProps<SVGSVGElement> & {
  size?: number;
  tone?: BrandTone;
  /** يرسم الشعار كامل (رمز + اسم البراند) */
  showWordmark?: boolean;
  label?: string;
};

export function BrandMark({
  size = 44,
  tone = "cobalt",
  className,
  showWordmark = false,
  label = "MISSION EDU",
  ...rest
}: BrandMarkProps) {
  const c = TONES[tone];
  const wordColor = tone === "ink" ? "#FAF6EE" : "#110E1F";

  if (showWordmark) {
    return (
      <svg
        viewBox="0 0 236 56"
        width={size * (236 / 56)}
        height={size}
        className={cn("shrink-0", className)}
        role="img"
        aria-label={label}
        focusable="false"
        {...rest}
      >
        <g transform="translate(4 4)">
          <MarkGlyph c={c} />
        </g>
        <text
          x="66"
          y="30"
          fill={wordColor}
          style={{
            fontFamily: "var(--font-lalezar)",
            fontSize: 25,
            letterSpacing: 0.4,
          }}
        >
          MISSION
        </text>
        <text
          x="66"
          y="49"
          fill={c.plate === "#110E1F" ? "#C9FF3B" : "#2447FF"}
          style={{
            fontFamily: "var(--font-lalezar)",
            fontSize: 17,
            letterSpacing: 3.4,
          }}
        >
          EDU
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      role="img"
      aria-label={label}
      focusable="false"
      {...rest}
    >
      <MarkGlyph c={c} />
    </svg>
  );
}

function MarkGlyph({ c }: { c: (typeof TONES)[BrandTone] }) {
  return (
    <>
      {/* اللوحة */}
      <rect
        x="2.5"
        y="2.5"
        width="43"
        height="43"
        rx="14"
        fill={c.plate}
        stroke={c.stroke}
        strokeWidth="3"
      />
      {/* قبعة التخرج */}
      <path
        d="M24 11.5 40.5 18.6 24 25.7 7.5 18.6Z"
        fill={c.glyph}
        stroke={c.stroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M14.6 22.4v6.1c0 3.1 18.8 3.1 18.8 0v-6.1"
        fill="none"
        stroke={c.glyph}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* الشرارة/الهدّاب */}
      <path
        d="M39.4 19.6v6.2"
        stroke={c.stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="39.4" cy="28.4" r="3.3" fill={c.accent} stroke={c.stroke} strokeWidth="2" />
      {/* سهم الصعود (الرسالة) */}
      <path
        d="M14 35.6h6.6l3.2-4.2 3.4 6.4 2.6-2.2H36"
        fill="none"
        stroke={c.accent}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

export default BrandMark;
