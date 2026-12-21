"use client";

import { Mail } from "lucide-react";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { StickerBadge } from "@/components/brand/StickerBadge";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const CONTACT_ITEMS = [
  { id: "whatsapp" as const, label: "واتساب الدعم", value: siteConfig.contact.whatsapp, href: siteConfig.contact.whatsappHref, tone: "bg-lime text-ink" },
  { id: "phone" as const, label: "اتصل بينا", value: siteConfig.contact.phone, href: siteConfig.contact.phoneHref, tone: "bg-cobalt text-cream" },
  { id: "globe" as const, label: "مواعيد الرد", value: siteConfig.contact.hours, href: siteConfig.contact.emailHref, tone: "bg-tangerine text-ink" },
  { id: "googlemaps" as const, label: "العنوان", value: siteConfig.contact.address, href: siteConfig.contact.mapsHref, tone: "bg-vermilion text-ink" },
];

export function FinalCta() {
  const { cta } = siteConfig;

  return (
    <section id="contact" className="relative scroll-mt-28 bg-cream px-4 py-16 sm:px-6 sm:py-24">
      <div className="relative mx-auto max-w-[1240px]">
        <Reveal duration={0.75}>
          <div className="relative overflow-hidden rounded-hero border-[3px] border-ink bg-ink p-6 shadow-pop-lime sm:p-10">
            <div className="dot-pattern pointer-events-none absolute inset-0 text-cream opacity-[0.09]" aria-hidden="true" />
            <div className="blob-cobalt pointer-events-none absolute -left-16 -top-16 h-72 w-72" aria-hidden="true" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <span className="tilt-a inline-flex rounded-full border-2 border-lime bg-transparent px-4 py-1.5 text-[12.5px] font-extrabold text-lime">
                  يلا نبدأ سوا
                </span>
                <h2 className="mt-4 font-lalezar text-[clamp(2rem,6vw,3.4rem)] leading-[1.15] text-cream">
                  {cta.heading}
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-[2] text-cream/78 sm:text-[16.5px]">
                  {cta.body}
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <ButtonLink
                    href={cta.primary.href}
                    variant="lime"
                    size="lg"
                    className="shadow-[6px_6px_0_0_#FAF6EE]"
                  >
                    {cta.primary.label}
                  </ButtonLink>
                  <ButtonLink
                    href={cta.secondary.href}
                    variant="ghost"
                    size="lg"
                    className="border-cream/50 text-cream hover:bg-cream/10 hover:border-cream"
                  >
                    {cta.secondary.label}
                  </ButtonLink>
                </div>
                <p className="mt-5 flex items-center gap-2 text-[13px] font-bold text-lime">
                  <Mail className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                  <a href={siteConfig.contact.emailHref} className="underline decoration-lime/40 underline-offset-4 hover:decoration-lime">
                    {siteConfig.contact.email}
                  </a>
                </p>
              </div>

              <div className="hidden justify-self-center lg:block">
                <StickerBadge
                  size={188}
                  label="سجّل دلوقتي · الحساب مجاني ·"
                  center={cta.seal}
                  centerSub="100%"
                  className="drop-shadow-[6px_6px_0_#2447FF]"
                />
              </div>
            </div>

            {/* بيانات التواصل */}
            <div className="relative mt-9 grid gap-3 border-t-2 border-dashed border-cream/25 pt-7 sm:grid-cols-2 lg:grid-cols-4">
              {CONTACT_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noreferrer noopener" : undefined}
                  className="group flex items-center gap-3 rounded-card border-2 border-cream/25 bg-cream/[0.06] p-3.5 transition-colors hover:border-lime"
                >
                  <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border-2 border-ink", item.tone)}>
                    <SocialIcon id={item.id} size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11.5px] font-extrabold text-lime">{item.label}</span>
                    <span className="block truncate text-[13.5px] font-bold text-cream/85" dir="auto">
                      {item.value}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FinalCta;
