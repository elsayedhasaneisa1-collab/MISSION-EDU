import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export type LegalSection = { heading: string; body: ReactNode };

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <SiteHeader />
      <main className="relative overflow-hidden bg-cream px-4 py-10 sm:px-6 sm:py-16">
        <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
        <article className="relative mx-auto w-full max-w-[860px] rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-9">
          <span className="tilt-a inline-flex rounded-full border-2 border-ink bg-lime px-4 py-1.5 text-[12.5px] font-extrabold text-ink shadow-pop-sm">
            MISSION EDU
          </span>
          <h1 className="mt-5 font-lalezar text-[clamp(2rem,6vw,3.4rem)] leading-tight text-ink">{title}</h1>
          <p className="mt-2 text-[12.5px] font-bold text-ink/55">آخر تحديث: {updated}</p>
          <p className="mt-5 rounded-card border-2 border-ink/15 bg-cream p-4 text-[14.5px] leading-[2] text-ink/80">{intro}</p>

          <div className="mt-7 flex flex-col gap-6">
            {sections.map((section, index) => (
              <section key={section.heading} className="min-w-0">
                <h2 className="flex items-start gap-3 font-lalezar text-[21px] leading-snug text-ink sm:text-[24px]">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-cobalt font-alexandria text-[13px] font-black text-cream">
                    {(index + 1).toLocaleString("en-US")}
                  </span>
                  {section.heading}
                </h2>
                <div className="mt-2 pr-11 text-[14.5px] leading-[2] text-ink/78 [&_a]:font-extrabold [&_a]:text-cobalt [&_a]:underline [&_a]:underline-offset-4 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pr-5">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

export default LegalPage;
