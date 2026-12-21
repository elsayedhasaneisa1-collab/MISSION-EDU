"use client";

import Link from "next/link";
import { ArrowLeft, Clock, Sparkles } from "lucide-react";
import { getIcon } from "@/lib/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LEARNING_PATHS } from "@/lib/learning-catalog";
import { cn } from "@/lib/utils";
import type { Tone } from "@/lib/site-config";

const SKIN: Record<Tone, { card: string; icon: string; chip: string }> = {
  cobalt: { card: "bg-cobalt text-cream", icon: "bg-lime text-ink", chip: "bg-cream text-ink" },
  vermilion: { card: "bg-paper text-ink", icon: "bg-vermilion text-ink", chip: "bg-ink text-cream" },
  lime: { card: "bg-paper text-ink", icon: "bg-lime text-ink", chip: "bg-ink text-lime" },
  tangerine: { card: "bg-paper text-ink", icon: "bg-tangerine text-ink", chip: "bg-ink text-tangerine" },
  ink: { card: "bg-ink text-cream", icon: "bg-lime text-ink", chip: "bg-paper text-ink" },
  cream: { card: "bg-paper text-ink", icon: "bg-cream text-ink", chip: "bg-cobalt text-cream" },
};

const PICKS = LEARNING_PATHS.slice(0, 6);

/** جزء تعليمي بديل عن التسعير: مادة ← فهم ← تطبيق ← مراجعة */
export function LearningPathsSection() {
  return (
    <section id="learning" className="relative scroll-mt-28 overflow-hidden bg-cream py-12 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-pattern absolute inset-0 text-ink opacity-[0.05]" />
        <div className="blob-lime absolute -left-20 top-20 h-72 w-72" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            kicker="مسارات التعلّم"
            title="المذاكرة مش لازم تبقى عشوائية"
            body="اختار مادة، امشِ على أربع محطات صغيرة، علّم اللي خلّصته، وبعدها افتح شرح من طالب فاهم. تقدمك بيتحفظ على جهازك."
            decorative="افهم.. طبّق.. راجع.. وعلّم غيرك"
            tone="lime"
            className="max-w-3xl"
          />
          <Reveal delay={0.1}>
            <Link
              href="/learn"
              className="press-pop inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border-[3px] border-ink bg-cobalt px-6 text-[15px] font-extrabold text-cream shadow-pop hover:bg-cobalt-dark"
            >
              افتح مركز التعلّم
              <ArrowLeft className="h-4.5 w-4.5" strokeWidth={2.4} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PICKS.map((path, i) => {
            const Icon = getIcon(path.icon);
            const skin = SKIN[path.tone];
            return (
              <Reveal key={path.id} delay={i * 0.04} duration={0.56} className="h-full">
                <article className={cn("hard-lift flex h-full flex-col gap-4 rounded-card border-[3px] border-ink p-5 shadow-pop", skin.card)}>
                  <div className="flex items-start justify-between gap-3">
                    <span className={cn("grid h-12 w-12 place-items-center rounded-[16px] border-2 border-ink shadow-pop-sm", skin.icon)}>
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className={cn("rounded-full border-2 border-ink px-3 py-1 text-[11.5px] font-extrabold", skin.chip)}>
                      {path.branch}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-lalezar text-[20px] leading-snug">{path.subject}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.85] opacity-80">{path.description}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-dashed border-current/20 pt-3">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-bold opacity-75">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      ٤ محطات · {path.units.reduce((sum, unit) => sum + unit.minutes, 0)} دقيقة
                    </span>
                    <Link
                      href={`/learn?subject=${encodeURIComponent(path.subject)}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-2 border-ink bg-lime px-3.5 text-[12px] font-extrabold text-ink shadow-pop-sm"
                    >
                      ابدأ
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.08} className="mt-6">
          <div className="flex flex-col items-start gap-3 rounded-card border-2 border-ink bg-lime p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="flex items-center gap-2 text-[14px] font-extrabold text-ink">
              <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
              كل مسار فيه فهم ومثال وتدريب ومراجعة — مش فيديوهات متكدسة.
            </p>
            <Link href="/learn" className="shrink-0 text-[13px] font-extrabold text-ink underline decoration-ink/35 underline-offset-4 hover:decoration-ink">
              شوف كل المواد
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default LearningPathsSection;
