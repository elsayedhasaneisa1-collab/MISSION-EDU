"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ShareButtons } from "@/components/gamification/ShareButtons";
import { ActionDialog } from "@/components/ui/ActionDialog";
import { Button } from "@/components/ui/Button";
import { avatarSrc, levelInfo, type LevelInfo } from "@/lib/gamification";
import { Trophy } from "lucide-react";

const CONFETTI = [
  { left: "8%", color: "bg-lime", delay: 0, rotate: 220 },
  { left: "20%", color: "bg-cobalt", delay: 0.25, rotate: -160 },
  { left: "33%", color: "bg-vermilion", delay: 0.5, rotate: 180 },
  { left: "46%", color: "bg-tangerine", delay: 0.1, rotate: 260 },
  { left: "58%", color: "bg-lime", delay: 0.65, rotate: -200 },
  { left: "70%", color: "bg-cobalt", delay: 0.35, rotate: 240 },
  { left: "82%", color: "bg-vermilion", delay: 0.55, rotate: -240 },
  { left: "92%", color: "bg-tangerine", delay: 0.15, rotate: 200 },
];

/**
 * احتفال الوصول لمستوى جديد: يظهر مرة واحدة أول ما الطالب يوصل المستوى،
 * بأنيميشن احترافي وأزرار مشاركة واتساب/تيليجرام.
 */
export function LevelUpCelebration({
  studentId,
  name,
  handle,
  gender,
  avatarKey,
  points,
}: {
  studentId: string;
  name: string;
  handle: string;
  gender: string | null | undefined;
  avatarKey: string | null | undefined;
  points: number;
}) {
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [celebration, setCelebration] = useState<LevelInfo | null>(null);

  useEffect(() => {
    if (!mounted || !studentId) return;
    const timer = window.setTimeout(() => {
      const info = levelInfo(points);
      const key = `mission-edu-level-seen:${studentId}`;
      let stored: number | null = null;
      try {
        const raw = window.localStorage.getItem(key);
        stored = raw === null ? null : Number(raw);
      } catch {
        stored = null;
      }

      // أول زيارة: بنسجّل المستوى الحالي بدون احتفال عشان مفيش مكافأة على مستوى قديم.
      if (stored === null || !Number.isFinite(stored)) {
        try {
          window.localStorage.setItem(key, String(info.level));
        } catch {}
        return;
      }
      const previous = Math.floor(stored);
      if (info.level > previous) {
        setCelebration(info);
        try {
          window.localStorage.setItem(key, String(info.level));
        } catch {}
      } else if (info.level < previous) {
        // لو المستوى نزل (تعديل من الإدارة)، نحدّث القيمة عشان الرجوع للمستوى يحتفل تاني.
        try {
          window.localStorage.setItem(key, String(info.level));
        } catch {}
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [mounted, points, studentId]);

  const close = () => setCelebration(null);
  const avatar = avatarSrc(avatarKey, gender);

  return (
    <ActionDialog
      open={celebration !== null}
      onClose={close}
      title="مبروك! وصلت لمستوى جديد"
      icon={<Trophy className="h-5 w-5" aria-hidden="true" />}
      size="sm"
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button type="button" variant="lime" size="md" onClick={close}>
            تمام، كمّل المذاكرة
          </Button>
        </div>
      }
    >
      {celebration ? (
        <div className="relative -mx-2 overflow-hidden px-2 pb-1 text-center">
          {/* كونفيتي متحرك */}
          {!reduce ? (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-44" aria-hidden="true">
              {CONFETTI.map((item, index) => (
                <motion.span
                  key={index}
                  className={`absolute top-0 h-3 w-2 rounded-[3px] border border-ink ${item.color}`}
                  style={{ left: item.left }}
                  initial={{ y: -24, opacity: 0, rotate: 0 }}
                  animate={{ y: [0, 150, 170], opacity: [0, 1, 1, 0], rotate: item.rotate }}
                  transition={{ duration: 2.2, delay: item.delay, repeat: Infinity, repeatDelay: 0.6, ease: "easeOut" }}
                />
              ))}
            </div>
          ) : null}

          <p className="sr-only" aria-live="assertive">
            مبروك {name}! وصلت للمستوى {celebration.level} {celebration.tier.title}
          </p>

          <div className="relative inline-flex flex-col items-center">
            <div className="relative grid place-items-center">
              {!reduce ? (
                <motion.span
                  className="absolute h-28 w-28 rounded-full border-[3px] border-cobalt"
                  initial={{ scale: 0.8, opacity: 0.7 }}
                  animate={{ scale: [0.85, 1.5], opacity: [0.6, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                  aria-hidden="true"
                />
              ) : null}
              <motion.span
                className="relative grid h-24 w-24 place-items-center overflow-hidden rounded-full border-[3px] border-ink bg-paper shadow-pop"
                initial={reduce ? { opacity: 1 } : { scale: 0.4, rotate: -12, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 240, damping: 14, delay: reduce ? 0 : 0.12 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={avatar} alt="" width={96} height={96} className="h-full w-full object-cover" />
              </motion.span>
              <span className="absolute -bottom-2 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-lime px-3 py-1 font-lalezar text-[15px] leading-none text-ink shadow-pop-sm">
                مستوى {celebration.level.toLocaleString("en-US")}
              </span>
            </div>

            <motion.p
              className="mt-6 font-lalezar text-[clamp(2rem,9vw,2.6rem)] leading-none text-cobalt"
              initial={reduce ? { opacity: 1 } : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 12, delay: reduce ? 0 : 0.25 }}
            >
              {celebration.tier.title}
            </motion.p>
            <p className="mt-2 max-w-sm text-[14px] font-bold leading-[1.9] text-ink/80">
              يا {name}! مستواك بقى {celebration.level.toLocaleString("en-US")} برصيد {points.toLocaleString("en-US")} نقطة،
              وأفاتارات جديدة بتتفتح لك. شارك إنجازك وخلّي زمايلك يشدّوا حيلهم 😉
            </p>
          </div>

          <div className="mt-5 rounded-card border-2 border-ink bg-butter p-3.5">
            <p className="mb-2.5 text-[12px] font-extrabold text-ink/70">شارك إنجازك على</p>
            <ShareButtons
              name={name}
              level={celebration.level}
              tier={celebration.tier.title}
              points={points}
              tone="celebration"
              size="md"
            />
            <p className="mt-2.5 text-[11px] font-semibold text-ink/55" dir="ltr">
              @{handle}
            </p>
          </div>
        </div>
      ) : null}
    </ActionDialog>
  );
}

export default LevelUpCelebration;
