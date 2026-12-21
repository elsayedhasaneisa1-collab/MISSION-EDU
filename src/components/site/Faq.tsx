"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function Faq() {
  const { faq } = siteConfig;
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <section id="faq" className="relative scroll-mt-28 bg-butter py-12 sm:py-20 lg:py-24">
      <div className="mx-auto grid max-w-[1240px] gap-9 px-4 sm:px-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading kicker={faq.kicker} title={faq.heading} tone="cobalt" />
          <Reveal delay={0.12}>
            <div className="mt-6 rounded-card border-[3px] border-ink bg-paper p-5 shadow-pop">
              <p className="font-lalezar text-[19px] text-ink">مش لاقي سؤالك؟</p>
              <p className="mt-2 text-[14px] leading-[1.9] text-ink/75">
                ابعتلنا على واتساب وهنرد عليك في نفس اليوم، أو اسأل على اللوحة وهتلاقي عشرات الطلاب
                جاهزين يساعدوك.
              </p>
              <a
                href={siteConfig.contact.whatsappHref}
                target="_blank"
                rel="noreferrer noopener"
                className="press-pop mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full border-[3px] border-ink bg-lime px-5 text-[14px] font-extrabold text-ink shadow-pop-sm"
              >
                كلّمنا على واتساب
              </a>
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col gap-3">
          {faq.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={item.q} delay={0.04 * i}>
                <div
                  className={cn(
                    "overflow-hidden rounded-card border-[3px] border-ink bg-paper transition-shadow",
                    isOpen ? "shadow-pop" : "shadow-pop-sm",
                  )}
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right"
                    >
                      <span className="font-lalezar text-[18px] leading-snug text-ink sm:text-[19.5px]">
                        {item.q}
                      </span>
                      <span
                        className={cn(
                          "grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink transition-colors",
                          isOpen ? "bg-cobalt text-cream" : "bg-butter text-ink",
                        )}
                      >
                        <ChevronDown
                          className={cn("h-4.5 w-4.5 transition-transform", isOpen && "rotate-180")}
                          strokeWidth={2.4}
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={`faq-panel-${i}`}
                        key="panel"
                        initial={reduce ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.32, ease: [0.22, 0.68, 0.32, 1] }}
                      >
                        <p className="border-t-2 border-dashed border-ink/20 px-5 py-4 text-[14.5px] leading-[2] text-ink/80">
                          {item.a}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Faq;
