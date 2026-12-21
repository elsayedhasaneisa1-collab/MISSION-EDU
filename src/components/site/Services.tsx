"use client";

import { getIcon } from "@/lib/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig, type Tone } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const TONE_CARD: Record<Tone, string> = {
  cobalt: "bg-cobalt text-cream",
  vermilion: "bg-vermilion text-ink",
  lime: "bg-lime text-ink",
  tangerine: "bg-tangerine text-ink",
  ink: "bg-ink text-lime",
  cream: "bg-cream text-ink",
};

const { services } = siteConfig;

export function Services() {
  return (
    <section id="services" className="relative scroll-mt-28 bg-cream py-12 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <SectionHeading
          kicker={services.kicker}
          title={services.heading}
          body={services.body}
          tone="vermilion"
          className="max-w-3xl"
        />

        <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {services.items.map((item, i) => {
            const Icon = getIcon(item.icon);
            return (
              <Reveal key={item.title} delay={0.05 * i} duration={0.6}>
                <article
                  className={cn(
                    "hard-lift group relative flex h-full flex-col gap-4 overflow-hidden rounded-card border-[3px] border-ink bg-paper p-5 shadow-pop",
                  )}
                >
                  <span
                    className={cn(
                      "absolute -left-8 -top-8 h-24 w-24 rotate-45 border-[3px] border-ink/10",
                      i % 2 === 0 ? "bg-lime/40" : "bg-cobalt/10",
                    )}
                    aria-hidden="true"
                  />
                  <div className="relative flex items-center gap-3">
                    <span
                      className={cn(
                        "grid h-14 w-14 shrink-0 place-items-center rounded-[18px] border-2 border-ink shadow-pop-sm",
                        TONE_CARD[item.tone],
                      )}
                    >
                      <Icon className="h-7 w-7" strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <span className="font-lalezar text-[13px] tracking-widest text-ink/62">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="relative font-lalezar text-[22px] leading-snug text-ink">
                    {item.title}
                  </h3>
                  <p className="relative text-[14.5px] leading-[1.95] text-ink/78">{item.body}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* شريط توضيحي: شكل بطاقة الشرح */}
        <Reveal delay={0.1} className="mt-10">
          <div className="grid items-center gap-6 rounded-card border-[3px] border-ink bg-butter p-5 shadow-pop lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <h3 className="font-lalezar text-[26px] leading-snug text-ink">
                كل منشور على اللوحة بيبقى شكله كده
              </h3>
              <ul className="mt-4 grid gap-2.5 text-[14.5px] font-semibold text-ink/80 sm:grid-cols-2">
                {[
                  "عنوان واضح + اسم المادة والصف",
                  "مشغّل فيديو يوتيوب جوه البطاقة",
                  "ملخص وأهم النقاط مكتوبة",
                  "إعجاب وحفظ وتعليقات",
                  "وسم «إجابة مفيدة» لأحسن رد",
                  "عداد مشاهدات من الطلاب",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rotate-45 border-2 border-ink bg-lime"
                      aria-hidden="true"
                    />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="tilt-b rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop">
              <div className="grid h-28 place-items-center rounded-btn border-2 border-ink bg-cobalt">
                <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-cream">
                  <span className="mr-[-3px] h-0 w-0 border-y-[9px] border-l-[15px] border-y-transparent border-l-vermilion" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-lalezar text-[17px] leading-snug text-ink">
                شرح المشتقة وتطبيقاتها
              </p>
              <p className="mt-1 text-[12.5px] font-bold text-ink/60">
                رياضة بحتة · تالتة ثانوي · ١٨ دقيقة
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-0.5 text-[11.5px] font-extrabold text-ink">
                  إعجاب وحفظ
                </span>
                <span className="rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-[11.5px] font-extrabold text-ink">
                  تعليقات
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default Services;
