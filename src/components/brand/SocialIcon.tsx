import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * SocialIcon — أيقونات PNG حقيقية لشعارات السوشيال، بملفات محلية شفافة.
 * whatsapp/facebook/instagram/tiktok/youtube/telegram/googlemaps مصدرها Simple Icons (CC0).
 * phone/globe من مجموعة Lucide (ISC). لون كل أيقونة يرث currentColor من العنصر الأب.
 */

export type SocialId =
  | "whatsapp"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "youtube"
  | "telegram"
  | "googlemaps"
  | "phone"
  | "email"
  | "globe";

export const socialIds: SocialId[] = [
  "whatsapp",
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
  "telegram",
  "googlemaps",
  "phone",
  "email",
  "globe",
];

export const SOCIAL_ICON_SOURCES: Record<SocialId, string> = {
  whatsapp: "Simple Icons — WhatsApp (CC0)",
  facebook: "Simple Icons — Facebook (CC0)",
  instagram: "Simple Icons — Instagram (CC0)",
  tiktok: "Simple Icons — TikTok (CC0)",
  youtube: "Simple Icons — YouTube (CC0)",
  telegram: "Simple Icons — Telegram (CC0)",
  googlemaps: "Simple Icons — Google Maps (CC0)",
  phone: "Lucide — ISC",
  email: "Lucide — ISC",
  globe: "Lucide — ISC",
};

export type SocialIconProps = Omit<HTMLAttributes<HTMLSpanElement>, "color"> & {
  id: SocialId;
  size?: number | string;
  title?: string;
  color?: string;
};

export function SocialIcon({
  id,
  size = 22,
  className,
  title,
  color,
  role,
  "aria-label": ariaLabel,
  style,
  ...rest
}: SocialIconProps) {
  const iconFile = id === "email" ? "email" : id;
  const src = `/icons/social/${iconFile}.png`;
  const sizeStyle = size === "100%" ? "100%" : typeof size === "number" ? `${size}px` : size;
  const mask: CSSProperties = {
    width: sizeStyle,
    height: sizeStyle,
    display: "inline-block",
    flexShrink: 0,
    verticalAlign: "middle",
    backgroundColor: color ?? "currentColor",
    maskImage: `url("${src}")`,
    maskRepeat: "no-repeat",
    maskPosition: "center",
    maskSize: "contain",
    WebkitMaskImage: `url("${src}")`,
    WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    WebkitMaskSize: "contain",
    ...style,
  };

  return (
    <span
      className={cn("social-png-icon", className)}
      style={mask}
      title={title}
      role={role ?? (ariaLabel || title ? "img" : undefined)}
      aria-label={ariaLabel ?? title}
      aria-hidden={rest["aria-hidden"] ?? !(ariaLabel || title)}
      {...rest}
    />
  );
}

export default SocialIcon;
