import { useId } from "react";
import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * StickerBadge — ختم مسنّن متحرك 150×150.
 * 18 نقطة، نصف قطر خارجي 72 وداخلي 62، fill = Acid Lime و stroke = Ink بعرض 2.5،
 * نص دائري على textPath بنصف قطر 46، ودائرة مركزية Ink نصف قطرها 30 باسم البراند.
 * دوران 360° خلال 18 ثانية Linear (بيقف مع prefers-reduced-motion من الـ CSS العام).
 */

export type StickerBadgeProps = Omit<SVGProps<SVGSVGElement>, "points"> & {
  size?: number;
  /** النص الدائري — قابل للتغيير */
  label?: string;
  /** اسم البراند في المركز */
  center?: string;
  /** سطر صغير تحت اسم البراند */
  centerSub?: string;
  fill?: string;
  stroke?: string;
  points?: number;
  radiusOuter?: number;
  radiusInner?: number;
  textRadius?: number;
  centerRadius?: number;
  spin?: boolean;
  className?: string;
};

function sealPath(
  cx: number,
  cy: number,
  points: number,
  radiusOuter: number,
  radiusInner: number,
): string {
  const total = points * 2;
  let d = "";
  for (let i = 0; i < total; i += 1) {
    const r = i % 2 === 0 ? radiusOuter : radiusInner;
    const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return `${d.trim()}Z`;
}

export function StickerBadge({
  size = 150,
  label = "MISSION EDU · نتعلّم مع بعض ·",
  center = "MISSION",
  centerSub = "EDU",
  fill = "#C9FF3B",
  stroke = "#110E1F",
  points = 18,
  radiusOuter = 72,
  radiusInner = 62,
  textRadius = 46,
  centerRadius = 30,
  spin = true,
  className,
  ...rest
}: StickerBadgeProps) {
  const uid = useId().replace(/:/g, "");
  const cx = 75;
  const cy = 75;
  const pathId = `seal-path-${uid}`;

  return (
    <svg
      viewBox="0 0 150 150"
      width={size}
      height={size}
      className={cn("overflow-visible", className)}
      role="img"
      aria-label={`${center} ${centerSub} — ${label}`}
      focusable="false"
      {...rest}
    >
      {/* الطبقة الدوّارة: الختم + النص الدائري */}
      <g
        className={spin ? "animate-seal-spin" : undefined}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      >
        <path
          d={sealPath(cx, cy, points, radiusOuter, radiusInner)}
          fill={fill}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          id={pathId}
          d={`M ${cx} ${cy} m -${textRadius} 0 a ${textRadius} ${textRadius} 0 1 1 ${
            textRadius * 2
          } 0 a ${textRadius} ${textRadius} 0 1 1 -${textRadius * 2} 0`}
          fill="none"
        />
        <text
          fill={stroke}
          style={{
            fontFamily: "var(--font-alexandria)",
            fontSize: 11.5,
            fontWeight: 700,
            letterSpacing: 1.1,
          }}
        >
          <textPath href={`#${pathId}`} startOffset="25%" textAnchor="middle">
            {label}
          </textPath>
        </text>
        {/* فواصل نجمية على محيط النص */}
        {[0, 90, 180, 270].map((deg) => {
          const a = (deg * Math.PI) / 180 - Math.PI / 2;
          const x = cx + Math.cos(a) * (textRadius + 12.5);
          const y = cy + Math.sin(a) * (textRadius + 12.5);
          return (
            <path
              key={deg}
              d={`M${x} ${y - 4.4} L${x + 1.5} ${y - 1.5} L${x + 4.4} ${y} L${x + 1.5} ${
                y + 1.5
              } L${x} ${y + 4.4} L${x - 1.5} ${y + 1.5} L${x - 4.4} ${y} L${x - 1.5} ${
                y - 1.5
              } Z`}
              fill={stroke}
            />
          );
        })}
      </g>

      {/* المركز ثابت (مايدورش) */}
      <circle cx={cx} cy={cy} r={centerRadius} fill={stroke} />
      <circle
        cx={cx}
        cy={cy}
        r={centerRadius - 4.5}
        fill="none"
        stroke={fill}
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />
      <text
        x={cx}
        y={centerSub ? cy + 1 : cy + 5}
        textAnchor="middle"
        fill="#FAF6EE"
        style={{ fontFamily: "var(--font-lalezar)", fontSize: 13.5, letterSpacing: 0.6 }}
      >
        {center}
      </text>
      {centerSub ? (
        <text
          x={cx}
          y={cy + 16}
          textAnchor="middle"
          fill={fill}
          style={{ fontFamily: "var(--font-lalezar)", fontSize: 11, letterSpacing: 2.4 }}
        >
          {centerSub}
        </text>
      ) : null}
    </svg>
  );
}

export default StickerBadge;
