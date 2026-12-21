"use client";

import { ArrowLeft, CheckCircle2, PlayCircle, Users } from "lucide-react";
import type { BoardStats } from "@/lib/board-types";
import { HeroIllustration } from "@/components/brand/HeroIllustration";
import { StickerBadge } from "@/components/brand/StickerBadge";
import { ButtonLink } from "@/components/ui/Button";
import { Marquee } from "@/components/ui/Marquee";
import { OrbitingCircles } from "@/components/ui/OrbitingCircles";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/site-config";

const hero = siteConfig.hero;

export function Hero({
  stats,
}: {
  stats: Pick<BoardStats, "students" | "lessons" | "solved" | "replies">;
}) {
  const realStats = [
    { label: "طالب مسجّل", value: stats.students },
    { label: "شرح فيديو", value: stats.lessons },
    { label: "طلب اتحل", value: stats.solved },
    { label: "رد تعليمي", value: stats.replies },
  ];

  return (
    <section className="relative overflow-hidden bg-cream pb-8 pt-6 sm:pb-16 sm:pt-12" id="top">
      {/* خلفية: نقاط + هالات لونية خفيفة جداً */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="dot-pattern absolute inset-0 text-ink opacity-[0.07]" />
        <div className="blob-cobalt absolute -right-24 top-4 h-72 w-72" />
        <div className="blob-lime absolute -left-20 top-52 h-80 w-80" />
        <div className="blob-vermilion absolute bottom-0 right-1/3 h-64 w-64" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-8">
          {/* ---------- النص ---------- */}
          <div className="order-1">
            <Reveal>
              <span className="tilt-a inline-flex items-center gap-2 rounded-full border-2 border-ink bg-lime px-4 py-1.5 text-[12.5px] font-extrabold text-ink shadow-pop-sm">
                <Users className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                {hero.eyebrow}
              </span>
            </Reveal>

            <Reveal delay={0.08} duration={0.7}>
              <h1 className="mt-5 font-lalezar text-[clamp(2.25rem,9vw,4.6rem)] leading-[1.12] text-ink">
                {hero.titleTop}{" "}
                <span className="relative inline-block">
                  <span className="relative z-10 px-2 text-cream">{hero.titleAccent}</span>
                  <span
                    className="absolute inset-0 -z-0 rounded-[14px] border-[3px] border-ink bg-cobalt shadow-pop-sm"
                    aria-hidden="true"
                  />
                </span>{" "}
                <br className="hidden sm:block" />
                {hero.titleBottom}
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-4 font-aref text-xl text-vermilion-dark sm:text-2xl" lang="ar">
                {hero.decorative}
              </p>
            </Reveal>

            <Reveal delay={0.2} duration={0.72}>
              <p className="mt-4 max-w-xl text-[15.5px] leading-[2] text-ink/80 sm:text-[17px]">
                {hero.body}
              </p>
            </Reveal>

            <Reveal delay={0.28}>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <ButtonLink
                  href={hero.primaryCta.href}
                  variant="primary"
                  size="lg"
                  icon={<ArrowLeft className="h-5 w-5" strokeWidth={2.4} />}
                >
                  {hero.primaryCta.label}
                </ButtonLink>
                <ButtonLink
                  href={hero.secondaryCta.href}
                  variant="lime"
                  size="lg"
                  icon={<PlayCircle className="h-5 w-5" strokeWidth={2.1} />}
                >
                  {hero.secondaryCta.label}
                </ButtonLink>
                <ButtonLink href={hero.tertiaryCta.href} variant="ghost" size="lg" shape="soft">
                  {hero.tertiaryCta.label}
                </ButtonLink>
              </div>
            </Reveal>

            <Reveal delay={0.34}>
              <p className="mt-4 flex items-center gap-2 text-[13px] font-bold text-ink/70">
                <CheckCircle2 className="h-4 w-4 text-cobalt" strokeWidth={2.2} aria-hidden="true" />
                {hero.trustNote}
              </p>
            </Reveal>

            {/* الأرقام */}
            <Reveal delay={0.4}>
              <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {realStats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-card border-2 border-ink bg-paper p-3 text-center shadow-pop-sm"
                  >
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-lalezar text-[clamp(1.5rem,4.6vw,2rem)] leading-none text-cobalt">
                      {s.value.toLocaleString("en-US")}
                    </dd>
                    <dd className="mt-1.5 text-[12px] font-bold text-ink/70">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          {/* ---------- الرسمة ---------- */}
          <div className="relative order-2 mx-auto w-full max-w-[440px] lg:max-w-none">
            <Reveal delay={0.1} duration={0.8} y={26}>
              <div className="relative rounded-hero border-[3px] border-ink bg-paper p-3 shadow-pop sm:p-5">
                <div className="dot-pattern pointer-events-none absolute inset-0 rounded-[26px] text-ink opacity-[0.06]" aria-hidden="true" />
                <HeroIllustration className="relative h-auto w-full" />
              </div>
            </Reveal>

            {/* الختم المتحرك + مدارات */}
            <div className="pointer-events-none absolute -bottom-6 -left-2 hidden sm:block lg:-left-10 lg:-bottom-10">
              <OrbitingCircles
                size={210}
                itemsA={[
                  <span key="a1" className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-vermilion text-ink shadow-pop-sm">
                    <PlayCircle className="h-4 w-4" strokeWidth={2.2} />
                  </span>,
                  <span key="a2" className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-lime text-ink shadow-pop-sm">
                    <Users className="h-4 w-4" strokeWidth={2.2} />
                  </span>,
                ]}
                itemsB={[
                  <span key="b1" className="h-4 w-4 rounded-full border-2 border-ink bg-cobalt" />,
                  <span key="b2" className="h-3 w-3 rounded-full border-2 border-ink bg-tangerine" />,
                ]}
              >
                <StickerBadge
                  size={132}
                  label={siteConfig.brand.sealLabel}
                  center={siteConfig.brand.sealCenter}
                  centerSub="EDU"
                  className="drop-shadow-[4px_4px_0_#110E1F]"
                />
              </OrbitingCircles>
            </div>

            {/* ملصق مائل */}
            <div className="tilt-b absolute -top-4 left-2 rounded-full border-2 border-ink bg-tangerine px-4 py-1.5 text-[12.5px] font-extrabold text-ink shadow-pop-sm sm:left-6">
              منصة من الطلاب للطلاب
            </div>
          </div>
        </div>
      </div>

      {/* شريط المواد المتحرك */}
      <div className="relative mt-10 border-y-[3px] border-ink bg-ink py-2.5 sm:mt-12 sm:py-3">
        <Marquee speed="slow">
          {siteConfig.marquee.items.map((item) => (
            <span
              key={item}
              className="mx-3 inline-flex items-center gap-3 whitespace-nowrap font-lalezar text-[19px] tracking-wide text-cream sm:text-[22px]"
            >
              <span className="inline-block h-2.5 w-2.5 rotate-45 bg-lime" aria-hidden="true" />
              {item}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

export default Hero;
