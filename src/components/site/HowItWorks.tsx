"use client";

import { ProcessIllustration } from "@/components/brand/ProcessIllustration";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig, type Tone } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const TONE_CHIP: Record<Tone, string> = {
  cobalt: "bg-cobalt text-cream",
  vermilion: "bg-vermilion text-ink",
  lime: "bg-lime text-ink",
  tangerine: "bg-tangerine text-ink",
  ink: "bg-ink text-lime",
  cream: "bg-cream text-ink",
};

const { how } = siteConfig;

export function HowItWorks() {
  return (
    <section id="how" className="relative scroll-mt-28 overflow-hidden bg-butter py-12 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-pattern absolute inset-0 text-ink opacity-[0.06]" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <SectionHeading
          kicker={how.kicker}
          title={how.heading}
          body={how.body}
          tone="cobalt"
          align="center"
          className="mx-auto max-w-3xl"
        />

        <Reveal delay={0.1} className="mt-10">
          <div className="rounded-hero border-[3px] border-ink bg-cream p-3 shadow-pop sm:p-6">
            <ProcessIllustration className="h-auto w-full" />
            <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t-[3px] border-dashed border-ink/25 pt-4 sm:flex-row">
              <p className="text-center text-[14px] font-bold text-ink/75 sm:text-right">
                من أول ما تسجّل لحد ما تقفل الدرس وتاخد نقاطك — الرحلة كلها على اللوحة.
              </p>
              <ButtonLink href="/board" variant="ink" size="sm">
                ادخل اللوحة
              </ButtonLink>
            </div>
          </div>
        </Reveal>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {how.steps.map((step, i) => (
            <li key={step.n} className="h-full list-none">
              <Reveal delay={0.08 * i} duration={0.6} className="h-full">
              <div className="relative flex h-full flex-col gap-3 rounded-card border-[3px] border-ink bg-paper p-5 shadow-pop">
                <span
                  className={cn(
                    "grid h-14 w-14 place-items-center rounded-[18px] border-2 border-ink font-lalezar text-[24px] shadow-pop-sm",
                    TONE_CHIP[step.tone],
                  )}
                  aria-hidden="true"
                >
                  {step.n}
                </span>
                <h3 className="font-lalezar text-[21px] leading-snug text-ink">{step.title}</h3>
                <p className="text-[14.5px] leading-[1.95] text-ink/78">{step.body}</p>
                {i < how.steps.length - 1 ? (
                  <span
                    className="absolute -left-[22px] top-1/2 hidden w-5 border-t-[3px] border-dashed border-ink/40 lg:block"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;
