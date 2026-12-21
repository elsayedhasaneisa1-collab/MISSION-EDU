"use client";

import { useEffect, useRef, useState } from "react";
import { Quote, Star } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig, type Tone } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const TONE_CARD: Record<Tone, { box: string; chip: string }> = {
  cobalt: { box: "bg-cobalt text-cream", chip: "bg-lime text-ink" },
  vermilion: { box: "bg-vermilion text-ink", chip: "bg-lime text-ink" },
  lime: { box: "bg-lime text-ink", chip: "bg-ink text-lime" },
  tangerine: { box: "bg-tangerine text-ink", chip: "bg-ink text-tangerine" },
  ink: { box: "bg-ink text-cream", chip: "bg-lime text-ink" },
  cream: { box: "bg-cream text-ink", chip: "bg-cobalt text-cream" },
};

function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce || !inView) return;
    let raf = 0;
    const start = performance.now();
    const duration = 1400;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, value]);

  return (
    <span ref={ref}>
      {display.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export function Voices() {
  const { voices, stats } = siteConfig;

  return (
    <>
      {/* ======== الأرقام ======== */}
      <section className="relative overflow-hidden bg-cream py-14 sm:py-18">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="stripe-pattern absolute inset-x-0 top-0 h-4 text-ink opacity-[0.08]" />
        </div>
        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.items.map((s, i) => (
              <Reveal key={s.label} delay={0.06 * i}>
                <div
                  className={cn(
                    "flex h-full flex-col items-center gap-1 rounded-card border-[3px] border-ink p-6 text-center shadow-pop",
                    TONE_CARD[s.tone].box,
                  )}
                >
                  <span className="font-lalezar text-[clamp(2.2rem,7vw,3.2rem)] leading-none">
                    <CountUp value={s.value} suffix={s.suffix} />
                  </span>
                  <span className="text-[13.5px] font-extrabold opacity-85">{s.label}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ======== آراء الطلاب ======== */}
      <section id="voices" className="relative scroll-mt-28 overflow-hidden bg-butter py-12 sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="dot-pattern absolute inset-0 text-ink opacity-[0.06]" />
          <div className="blob-cobalt absolute -right-24 bottom-10 h-72 w-72" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
          <SectionHeading
            kicker={voices.kicker}
            title={voices.heading}
            body={voices.body}
            tone="tangerine"
            align="center"
            className="mx-auto max-w-2xl"
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {voices.items.map((t, i) => (
              <Reveal key={t.name} delay={0.07 * i} duration={0.6}>
                <figure
                  className={cn(
                    "flex h-full flex-col gap-3 rounded-card border-[3px] border-ink bg-paper p-5 shadow-pop",
                    t.tilt,
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "grid h-10 w-10 place-items-center rounded-full border-2 border-ink",
                        TONE_CARD[t.tone].chip,
                      )}
                    >
                      <Quote className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span className="flex items-center gap-0.5" aria-label={`تقييم ${t.rating} من 5`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={cn(
                            "h-4 w-4",
                            idx < t.rating ? "fill-tangerine text-ink" : "fill-none text-ink/62",
                          )}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </div>
                  <blockquote className="text-[14.5px] leading-[1.95] text-ink/85">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-auto border-t-2 border-dashed border-ink/20 pt-3">
                    <span className="block font-lalezar text-[17px] text-ink">{t.name}</span>
                    <span className="block text-[12.5px] font-bold text-ink/60">{t.role}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1} className="mt-9">
            <motion.p
              className="mx-auto max-w-2xl rounded-card border-2 border-ink bg-lime px-5 py-3 text-center font-lalezar text-[19px] text-ink shadow-pop-sm"
              initial={{ opacity: 1 }}
            >
              «أحسن حاجة حصلتلي في الثانوية إني لقيت حد يفهمني بلغتي»
            </motion.p>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export default Voices;
