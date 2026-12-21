import { forwardRef } from "react";
import type { HTMLAttributes, CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * PngIcon — أيقونة واجهة مبنية على ملف PNG شفاف، لا SVG inline.
 * نستخدم الـ alpha mask للـ PNG كي ترث الأيقونة currentColor من Tailwind
 * وتظل واضحة فوق كل ألوان الهوية، من غير نسخ ملوّنة متعددة.
 */

export const PNG_ICON_NAMES = [
  "ArrowLeft",
  "BadgeCheck",
  "Bell",
  "Bookmark",
  "BookOpen",
  "Check",
  "CheckCircle2",
  "CircleCheck",
  "CircleHelp",
  "Clock",
  "ChevronDown",
  "Compass",
  "ExternalLink",
  "Eye",
  "EyeOff",
  "Filter",
  "Flame",
  "GraduationCap",
  "HandHeart",
  "Heart",
  "Layers",
  "Lightbulb",
  "Link2",
  "Lock",
  "LogOut",
  "Mail",
  "MapPin",
  "Medal",
  "Megaphone",
  "Menu",
  "MessageCircle",
  "NotebookPen",
  "PartyPopper",
  "PenLine",
  "Phone",
  "Play",
  "PlayCircle",
  "Plus",
  "Quote",
  "Rocket",
  "Search",
  "Send",
  "Shield",
  "Sparkles",
  "Star",
  "Target",
  "ThumbsUp",
  "Timer",
  "Trash2",
  "TrendingUp",
  "Trophy",
  "User",
  "Users",
  "Video",
  "X",
  "Zap",
  "Globe",
  "House",
  "UserRound",
  "ShieldCheck",
  "CircleX",
  "TriangleAlert",
  "Info",
  "Download",
  "RefreshCw",
  "Gamepad2",
  "Volume2",
  "VolumeX",
  "Pause",
  "WifiOff",
  "Wifi",
] as const;

export type PngIconName = (typeof PNG_ICON_NAMES)[number];

export type PngIconProps = Omit<HTMLAttributes<HTMLSpanElement>, "color"> & {
  name: PngIconName;
  size?: number | string;
  /** يقبل نفس props المألوفة في Lucide لتسهيل الترحيل */
  strokeWidth?: number;
  color?: string;
  fill?: string;
};

function toKebab(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

export const PngIcon = forwardRef<HTMLSpanElement, PngIconProps>(function PngIcon(
  { name, size, color, className, style, title, role, "aria-label": ariaLabel, ...rest },
  ref,
) {
  const path = `/icons/lucide/${toKebab(name)}.png`;
  const iconStyle: CSSProperties = {
    display: "inline-block",
    flexShrink: 0,
    verticalAlign: "middle",
    backgroundColor: color ?? "currentColor",
    maskImage: `url("${path}")`,
    maskRepeat: "no-repeat",
    maskPosition: "center",
    maskSize: "contain",
    WebkitMaskImage: `url("${path}")`,
    WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    WebkitMaskSize: "contain",
    ...(size !== undefined ? { width: size, height: size } : {}),
    ...style,
  };

  return (
    <span
      ref={ref}
      className={cn("png-icon", className)}
      style={iconStyle}
      title={title}
      role={role ?? (ariaLabel || title ? "img" : undefined)}
      aria-label={ariaLabel}
      aria-hidden={rest["aria-hidden"] ?? !(ariaLabel || title)}
      {...rest}
    />
  );
});

PngIcon.displayName = "PngIcon";

export default PngIcon;
