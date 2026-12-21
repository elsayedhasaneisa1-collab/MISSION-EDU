"use client";

import { Check, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig, type Tone } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const PLAN_SKIN: Record<Tone, { box: string; price: string; perk: string }> = {
  cobalt: { box: "bg-cobalt text-cream", price: "text-lime", perk: "bg-lime text-ink" },
  vermilion: { box: "bg-paper text-ink", price: "text-vermilion", perk: "bg-vermilion text-ink" },
  lime: { box: "bg-paper text-ink", price: "text-ink", perk: "bg-lime text-ink" },
  tangerine: { box: "bg-paper text-ink", price: "text-tangerine", perk: "bg-tangerine text-ink" },
  ink: { box: "bg-ink text-cream", price: "text-lime", perk: "bg-lime text-ink" },
  cream: { box: "bg-paper text-ink", price: "text-cobalt", perk: "bg-cobalt text-cream" },
};

export function Pricing() {
  const { pricing } = siteConfig;

  return (
    <section id="pricing" className="relative scroll-mt-28 overflow-hidden bg-cream py-12 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-pattern absolute inset-0 text-ink opacity-[0.05]" />
        <div className="blob-vermilion absolute -left-20 top-16 h-72 w-72" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <SectionHeading
          kicker={pricing.kicker}
          title={pricing.heading}
          body={pricing.body}
          tone="lime"
          align="center"
          className="mx-auto max-w-2xl"
        />

        <div className="mt-11 grid items-start gap-6 lg:grid-cols-3">
          {pricing.plans.map((plan, i) => {
            const skin = PLAN_SKIN[plan.tone];
            return (
              <Reveal key={plan.id} delay={0.08 * i} duration={0.62}>
                <article
                  className={cn(
                    "relative flex h-full flex-col gap-5 rounded-hero border-[3px] border-ink p-6 shadow-pop",
                    skin.box,
                    plan.featured && "lg:-translate-y-3 lg:shadow-pop-lg",
                  )}
                >
                  {plan.badge ? (
                    <span className="tilt-b absolute -top-4 right-6 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-vermilion px-3.5 py-1.5 text-[12px] font-extrabold text-ink shadow-pop-sm">
                      <Sparkles className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                      {plan.badge}
                    </span>
                  ) : null}

                  <header>
                    <h3
                      className={cn(
                        "font-lalezar text-[24px] leading-tight",
                        plan.featured ? "text-cream" : "text-ink",
                      )}
                    >
                      {plan.name}
                    </h3>
                    <p
                      className={cn(
                        "mt-2 text-[13.5px] leading-relaxed",
                        plan.featured ? "text-cream/90" : "text-ink/70",
                      )}
                    >
                      {plan.summary}
                    </p>
                  </header>

                  <div className="flex items-end gap-2">
                    <span className={cn("font-lalezar text-[52px] leading-none", skin.price)}>
                      {plan.price}
                    </span>
                    <span
                      className={cn(
                        "pb-2 text-[13px] font-bold",
                        plan.featured ? "text-cream/90" : "text-ink/65",
                      )}
                    >
                      {plan.period}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-2.5">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5">
                        <span
                          className={cn(
                            "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-ink",
                            skin.perk,
                          )}
                        >
                          <Check className="h-3 w-3" strokeWidth={3.2} aria-hidden="true" />
                        </span>
                        <span
                          className={cn(
                            "text-[14px] font-semibold leading-relaxed",
                            plan.featured ? "text-cream/92" : "text-ink/85",
                          )}
                        >
                          {perk}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-2">
                    <ButtonLink
                      href={plan.href}
                      size="md"
                      className="w-full"
                      variant={plan.featured ? "lime" : plan.tone === "vermilion" ? "vermilion" : "primary"}
                    >
                      {plan.cta}
                    </ButtonLink>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.12}>
          <p className="mt-8 text-center text-[13px] font-semibold text-ink/60">{pricing.note}</p>
        </Reveal>
      </div>
    </section>
  );
}

export default Pricing;
