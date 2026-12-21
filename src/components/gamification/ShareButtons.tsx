"use client";

import { Link2 } from "lucide-react";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { useToast } from "@/components/ui/ToastProvider";
import { cn } from "@/lib/utils";

/**
 * أزرار مشاركة الإنجاز: واتساب + تيليجرام + نسخ الرابط.
 * النص والرابط بيتحسبوا وقت الضغط فقط (بدون window أثناء الرسم) عشان مفيش اختلاف SSR.
 */
export function ShareButtons({
  name,
  level,
  tier,
  points,
  size = "md",
  className,
  tone = "card",
}: {
  name: string;
  level: number;
  tier: string;
  points: number;
  size?: "sm" | "md";
  className?: string;
  tone?: "card" | "celebration";
}) {
  const toast = useToast();

  const build = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/`;
    const text = `${name} وصل للمستوى ${level} (${tier}) برصيد ${points.toLocaleString("en-US")} نقطة على MISSION EDU — ذاكر معانا!`;
    return { url, text };
  };

  const open = (target: string) => {
    window.open(target, "_blank", "noopener,noreferrer");
  };

  const shareWhatsApp = () => {
    const { url, text } = build();
    open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`);
  };

  const shareTelegram = () => {
    const { url, text } = build();
    open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
  };

  const copyLink = async () => {
    const { url, text } = build();
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      toast.notify({ type: "success", message: "اتنسخ نص المشاركة والرابط" });
    } catch {
      toast.notify({ type: "error", message: "مقدرناش ننسخ، جرّب تاني" });
    }
  };

  const base =
    "press-pop inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink font-extrabold shadow-pop-sm";
  const dims = size === "sm" ? "min-h-[40px] px-3.5 text-[12px]" : "min-h-[46px] px-4 text-[13px]";
  const iconSize = size === "sm" ? 16 : 18;

  return (
    <div
      className={cn("flex flex-wrap items-center gap-2", tone === "celebration" && "justify-center", className)}
      role="group"
      aria-label="مشاركة الإنجاز"
    >
      <button type="button" onClick={shareWhatsApp} className={cn(base, dims, "bg-lime text-ink")} aria-label="شارك على واتساب">
        <SocialIcon id="whatsapp" size={iconSize} />
        واتساب
      </button>
      <button type="button" onClick={shareTelegram} className={cn(base, dims, "bg-cobalt text-cream")} aria-label="شارك على تيليجرام">
        <SocialIcon id="telegram" size={iconSize} />
        تيليجرام
      </button>
      <button
        type="button"
        onClick={copyLink}
        className={cn(base, dims, "bg-paper text-ink hover:bg-butter")}
        aria-label="انسخ نص المشاركة والرابط"
        title="نسخ الرابط"
      >
        <Link2 className="h-4 w-4" aria-hidden="true" />
        <span className={size === "sm" ? "sr-only sm:not-sr-only" : undefined}>نسخ</span>
      </button>
    </div>
  );
}

export default ShareButtons;
