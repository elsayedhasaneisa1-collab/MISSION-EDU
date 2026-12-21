"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PartyPopper, Sparkles, X } from "lucide-react";
import { ShareAchievementButtons } from "@/components/gamification/ShareAchievementButtons";

const COLORS = ["#C9FF3B", "#FF9F1C", "#FF4D2D", "#2447FF", "#FAF6EE"];

/** احتفال متحرك احترافي يظهر مرة واحدة عند ارتفاع مستوى الطالب. */
export function LevelUpCelebration({
  level,
  tierTitle,
  handle,
  points,
}: {
  level: number;
  tierTitle: string;
  handle?: string;
  points: number;
}) {
  const previousLevel = useRef(level);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (level > previousLevel.current) setOpen(true);
    previousLevel.current = level;
  }, [level]);

  const pieces = useMemo(
    () =>
      Array.from({ length: reduceMotion ? 8 : 22 }, (_, index) => ({
        id: index,
        left: (index * 47) % 100,
        delay: (index % 7) * 0.08,
        duration: 1.8 + (index % 5) * 0.22,
        color: COLORS[index % COLORS.length],
        rotate: (index * 37) % 360,
        size: 7 + (index % 4) * 3,
      })),
    [reduceMotion],
  );

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-ink/75 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="level-up-title"
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {pieces.map((piece) => (
              <motion.span
                key={piece.id}
                className="absolute top-[-24px] rounded-[3px] border border-ink/20"
                style={{
                  left: `${piece.left}%`,
                  width: piece.size,
                  height: piece.size * 0.55,
                  backgroundColor: piece.color,
                }}
                initial={{ y: -30, rotate: piece.rotate, opacity: 0 }}
                animate={
                  reduceMotion
                    ? { opacity: [0, 1, 0.8] }
                    : { y: ["-5vh", "105vh"], rotate: [piece.rotate, piece.rotate + 420], opacity: [0, 1, 1, 0] }
                }
                transition={{ duration: piece.duration, delay: piece.delay, repeat: reduceMotion ? 0 : Infinity, ease: "easeIn" }}
              />
            ))}
          </div>

          <motion.section
            initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.82, y: 34 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="relative w-full max-w-[440px] overflow-hidden rounded-[30px] border-[4px] border-ink bg-cream p-5 text-center shadow-pop-lg sm:p-7"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق الاحتفال"
              className="press-pop absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-paper text-ink shadow-pop-sm"
            >
              <X className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
            </button>

            <motion.span
              initial={reduceMotion ? false : { rotate: -12, scale: 0.7 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 12 }}
              className="mx-auto grid h-20 w-20 place-items-center rounded-[28px] border-[3px] border-ink bg-lime text-ink shadow-pop"
            >
              <PartyPopper className="h-10 w-10" strokeWidth={1.9} aria-hidden="true" />
            </motion.span>

            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cobalt px-4 py-1.5 text-[12px] font-black text-cream shadow-pop-sm">
              <Sparkles className="h-4 w-4 text-lime" aria-hidden="true" />
              مستوى جديد · Level {level}
            </p>

            <h2 id="level-up-title" className="mt-3 font-lalezar text-[38px] leading-[1.08] text-ink">
              مبروك! <span className="text-cobalt">{tierTitle}</span>
            </h2>
            <p className="mx-auto mt-2 max-w-[320px] text-[14.5px] font-bold leading-[1.85] text-ink/72">
              وصلت إلى المستوى {level} برصيد {points.toLocaleString("en-US")} نقطة. استمر، كل شرح ومساعدة ورد بيقرّبك للمستوى الجاي.
            </p>

            {handle ? (
              <ShareAchievementButtons handle={handle} level={level} tierTitle={tierTitle} className="mt-5" />
            ) : null}

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="press-pop mt-3 inline-flex min-h-[46px] w-full items-center justify-center rounded-full border-[3px] border-ink bg-ink px-5 text-[14px] font-black text-lime shadow-pop-sm"
            >
              تابع التعلّم
            </button>
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default LevelUpCelebration;
