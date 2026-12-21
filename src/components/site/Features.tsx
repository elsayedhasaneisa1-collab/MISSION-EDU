"use client";

import { getIcon } from "@/lib/icons";
import { SystemBeams } from "@/components/brand/SystemBeams";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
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

export function Features() {
  const { beams, features, subjects } = siteConfig;

  return (
    <>
      {/* ======== شبكة النظام ======== */}
      <section id="features" className="relative scroll-mt-28 overflow-hidden bg-cream py-12 sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="dot-pattern absolute inset-0 text-ink opacity-[0.06]" />
          <div className="blob-lime absolute -left-16 top-24 h-72 w-72" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
          <SectionHeading
            kicker={beams.kicker}
            title={beams.heading}
            body={beams.body}
            align="center"
            tone="lime"
            className="mx-auto max-w-3xl"
          />

          <Reveal delay={0.08} className="mt-8">
            <SystemBeams nodes={beams.nodes} centerLabel={siteConfig.brand.name} />
          </Reveal>

          {/* ======== بطاقات المميزات ======== */}
          <div className="mt-14">
            <SectionHeading
              kicker={features.kicker}
              title={features.heading}
              body={features.body}
              tone="vermilion"
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.items.map((item, i) => {
                const Icon = getIcon(item.icon);
                return (
                  <Reveal key={item.title} delay={0.05 * i} duration={0.58}>
                    <article className="hard-lift flex h-full items-start gap-4 rounded-card border-[3px] border-ink bg-paper p-5 shadow-pop">
                      <span
                        className={cn(
                          "grid h-12 w-12 shrink-0 place-items-center rounded-[16px] border-2 border-ink shadow-pop-sm",
                          TONE_CHIP[item.tone],
                        )}
                      >
                        <Icon className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-lalezar text-[19px] leading-snug text-ink">{item.title}</h3>
                        <p className="mt-1.5 text-[14px] leading-[1.9] text-ink/78">{item.body}</p>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ======== المواد ======== */}
      <section className="relative overflow-hidden bg-ink py-16 text-cream sm:py-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="dot-pattern absolute inset-0 text-cream opacity-[0.08]" />
        </div>
        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="tilt-a inline-flex rounded-full border-2 border-lime bg-transparent px-4 py-1.5 text-[12.5px] font-extrabold text-lime">
                {subjects.kicker}
              </span>
              <h2 className="mt-4 font-lalezar text-[clamp(1.8rem,5vw,3rem)] leading-tight text-cream">
                {subjects.heading}
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-[1.9] text-cream/72">{subjects.body}</p>
            </div>
            <p className="rounded-card border-2 border-cream/25 bg-cream/5 px-4 py-3 font-lalezar text-[15px] text-lime">
              +١٦ مادة · شعبتين · ٣ صفوف
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {subjects.list.map((s, i) => {
              const Icon = getIcon(s.icon);
              return (
                <Reveal key={s.name} delay={0.04 * i}>
                  <a
                    href={`/board?subject=${encodeURIComponent(s.name)}`}
                    className="group flex items-center gap-3 rounded-card border-2 border-cream/30 bg-cream/[0.06] p-4 transition-colors hover:border-lime hover:bg-cream/12"
                  >
                    <span
                      className={cn(
                        "grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border-2 border-ink",
                        TONE_CHIP[s.tone],
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-lalezar text-[17px] text-cream">
                        {s.name}
                      </span>
                      <span className="block text-[12.5px] font-bold text-lime">
                        {s.count} منشور
                      </span>
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

export default Features;
