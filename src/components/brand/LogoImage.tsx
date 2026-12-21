import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * LogoImage — أيقونة المنصة كصورة PNG (قبعة التخرج + M + الكتاب المفتوح).
 * الملف: public/brand/mission-edu-logo.png (512×512 بخلفية شفافة).
 * لاستبدال الشعار: ضع ملف PNG جديد بنفس الاسم والمسار.
 */
export function LogoImage({
  size = 44,
  className,
  priority = false,
  alt = "شعار MISSION EDU",
}: {
  size?: number;
  className?: string;
  priority?: boolean;
  alt?: string;
}) {
  return (
    <Image
      src="/brand/mission-edu-logo.png"
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      className={cn("shrink-0 select-none object-contain", className)}
      draggable={false}
      unoptimized
    />
  );
}

export default LogoImage;
