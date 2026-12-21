"use client";

import { useState } from "react";
import { ArrowLeft, Heart, Play, Search, Sparkles, Trophy, Video } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { SocialIcon, socialIds } from "@/components/brand/SocialIcon";
import { StickerBadge } from "@/components/brand/StickerBadge";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { colorTokens, motionTokens, radiusTokens, shadowTokens, typeTokens } from "@/lib/design-tokens";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const SOCIAL_TONE: Record<string, string> = {
  whatsapp: "bg-lime text-ink",
  facebook: "bg-cobalt text-cream",
  instagram: "bg-vermilion text-ink",
  tiktok: "bg-ink text-lime",
  youtube: "bg-paper text-vermilion",
  googlemaps: "bg-tangerine text-ink",
  phone: "bg-cobalt text-lime",
  globe: "bg-cream text-ink",
};

export function DesignPreview() {
  const [label, setLabel] = useState<string>(siteConfig.brand.sealLabel);
  const [center, setCenter] = useState<string>(siteConfig.brand.sealCenter);

  return (
    <section id="preview" className="relative scroll-mt-28 overflow-hidden bg-cream py-12 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="dot-pattern absolute inset-0 text-ink opacity-[0.06]" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <SectionHeading
          kicker={siteConfig.preview.kicker}
          title={siteConfig.preview.heading}
          body={siteConfig.preview.body}
          tone="cobalt"
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {/* ---------- الألوان ---------- */}
          <Reveal className="lg:col-span-2">
            <div className="rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-7">
              <h3 className="font-lalezar text-[24px] text-ink">لوحة الألوان — Neo-Bodega Editorial Pop</h3>
              <p className="mt-1.5 text-[13.5px] font-semibold text-ink/65">
                التوزيع: 60% Cream وWhite · 25% Ink · 10% Cobalt · 5% Lime وVermilion
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {colorTokens.map((c) => (
                  <div
                    key={c.hex}
                    className="overflow-hidden rounded-card border-2 border-ink shadow-pop-sm"
                  >
                    <div
                      className="flex h-20 items-end justify-between p-2.5"
                      style={{ backgroundColor: c.hex, color: c.onColor }}
                    >
                      <span className="font-lalezar text-[15px] leading-none">{c.name}</span>
                      <span className="text-[10.5px] font-extrabold tracking-tight opacity-80">
                        {c.hex}
                      </span>
                    </div>
                    <div className="bg-cream px-3 py-2.5">
                      <p className="text-[12px] font-bold leading-snug text-ink">{c.ar}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-ink/62">{c.role}</p>
                      <p className="mt-1.5 rounded-full border border-ink/25 bg-butter px-2 py-0.5 text-[10px] font-extrabold text-ink/75">
                        {c.contrast}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* ---------- الخطوط ---------- */}
          <Reveal delay={0.06}>
            <div className="flex h-full flex-col gap-4 rounded-hero border-[3px] border-ink bg-butter p-5 shadow-pop sm:p-7">
              <h3 className="font-lalezar text-[24px] text-ink">الخطوط</h3>
              <div className="flex flex-col gap-3">
                {typeTokens.map((t) => (
                  <div key={t.name} className="rounded-card border-2 border-ink bg-paper p-4 shadow-pop-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-lalezar text-[17px] text-cobalt">{t.name}</span>
                      <span className="rounded-full border-2 border-ink bg-lime px-2 py-0.5 text-[10.5px] font-extrabold text-ink">
                        Google Fonts
                      </span>
                    </div>
                    <p className={cn("mt-2 text-[19px] leading-relaxed text-ink", t.className)}>
                      {t.sample}
                    </p>
                    <p className="mt-2 text-[12px] font-semibold leading-relaxed text-ink/62">{t.use}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* ---------- الظلال والحواف ---------- */}
          <Reveal delay={0.1}>
            <div className="flex h-full flex-col gap-4 rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-7">
              <h3 className="font-lalezar text-[24px] text-ink">ظلال صلبة وحواف Rounded</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {shadowTokens.map((s) => (
                  <div
                    key={s.name}
                    className="rounded-card border-2 border-ink bg-cream p-3.5"
                    style={{ boxShadow: s.value }}
                  >
                    <code className="font-mono text-[11.5px] font-bold text-cobalt">{s.name}</code>
                    <p className="mt-1 font-mono text-[10.5px] text-ink/60">{s.value}</p>
                    <p className="mt-1.5 text-[12px] font-bold text-ink/80">{s.use}</p>
                  </div>
                ))}
              </div>
              <div className="mt-1 flex flex-wrap gap-3">
                {radiusTokens.map((r) => (
                  <div
                    key={r.name}
                    className="flex min-w-[120px] flex-1 flex-col items-center gap-2 border-2 border-ink bg-cobalt p-3 text-center"
                    style={{ borderRadius: r.value }}
                  >
                    <code className="font-mono text-[11px] font-bold text-lime">{r.name}</code>
                    <span className="font-lalezar text-[18px] leading-none text-cream">{r.value}</span>
                    <span className="text-[10.5px] font-bold text-cream">{r.use}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* ---------- الأزرار ---------- */}
          <Reveal delay={0.12} className="lg:col-span-2">
            <div className="rounded-hero border-[3px] border-ink bg-butter p-5 shadow-pop sm:p-7">
              <h3 className="font-lalezar text-[24px] text-ink">الأزرار</h3>
              <p className="mt-1.5 text-[13.5px] font-semibold text-ink/65">
                Pill بحد Ink 3px وظل صلب، والضغط بينزّل الزر 4px.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg" icon={<ArrowLeft className="h-5 w-5" strokeWidth={2.4} />}>
                  ابدأ مجاناً
                </Button>
                <Button variant="lime" size="md" icon={<Play className="h-4.5 w-4.5" strokeWidth={2.2} />}>
                  اتفرج على الشرح
                </Button>
                <Button variant="vermilion" size="md" icon={<Sparkles className="h-4.5 w-4.5" strokeWidth={2.2} />}>
                  عرض خاص
                </Button>
                <Button variant="ink" size="md" icon={<Trophy className="h-4.5 w-4.5" strokeWidth={2.2} />}>
                  لوحة الشرف
                </Button>
                <Button variant="paper" size="sm">زر ثانوي</Button>
                <Button variant="ghost" size="sm" shape="soft">Ghost</Button>
                <Button variant="primary" size="sm" disabled>معطّل</Button>
              </div>
              <div className="mt-6 grid gap-4 border-t-2 border-dashed border-ink/25 pt-5 sm:grid-cols-2">
                <div>
                  <p className="font-lalezar text-[17px] text-ink">أيقونات Lucide (strokeWidth ≈ 1.9)</p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {[
                      { Icon: Video, tone: "bg-cobalt text-cream" },
                      { Icon: Search, tone: "bg-lime text-ink" },
                      { Icon: Heart, tone: "bg-vermilion text-ink" },
                      { Icon: Trophy, tone: "bg-tangerine text-ink" },
                      { Icon: Sparkles, tone: "bg-ink text-lime" },
                      { Icon: Play, tone: "bg-paper text-cobalt" },
                    ].map(({ Icon, tone }, i) => (
                      <span
                        key={i}
                        className={cn("grid h-12 w-12 place-items-center rounded-[16px] border-2 border-ink shadow-pop-sm", tone)}
                      >
                        <Icon className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-[12px] font-semibold text-ink/60">
                    الأحجام: 16 · 20 · 24px للواجهة، و28–32px جوه بطاقات المميزات.
                  </p>
                </div>
                <div>
                  <p className="font-lalezar text-[17px] text-ink">أيقونات السوشيال PNG حقيقية · 22px</p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {socialIds.map((id) => (
                      <a
                        key={id}
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        aria-label={id}
                        className={cn(
                          "press-pop grid h-12 w-12 place-items-center rounded-full border-2 border-ink shadow-pop-sm",
                          SOCIAL_TONE[id],
                        )}
                      >
                        <SocialIcon id={id} size={22} />
                      </a>
                    ))}
                  </div>
                  <p className="mt-3 text-[12px] font-semibold text-ink/60">
                    المسارات من Simple Icons (CC0) · viewBox 0 0 24 24 · fill currentColor
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* ---------- البراند مارك ---------- */}
          <Reveal delay={0.14}>
            <div className="flex h-full flex-col gap-4 rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-7">
              <h3 className="font-lalezar text-[24px] text-ink">BrandMark على كل الأسطح</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid place-items-center gap-2 rounded-card border-2 border-ink bg-cream p-4">
                  <BrandMark size={56} tone="cobalt" />
                  <span className="text-[11.5px] font-bold text-ink/60">على Cream</span>
                </div>
                <div className="grid place-items-center gap-2 rounded-card border-2 border-ink bg-ink p-4">
                  <BrandMark size={56} tone="ink" />
                  <span className="text-[11.5px] font-bold text-cream/70">على Ink</span>
                </div>
                <div className="grid place-items-center gap-2 rounded-card border-2 border-ink bg-cobalt p-4">
                  <BrandMark size={56} tone="cream" />
                  <span className="text-[11.5px] font-bold text-cream">على Cobalt</span>
                </div>
                <div className="grid place-items-center gap-2 rounded-card border-2 border-ink bg-lime p-4">
                  <BrandMark size={56} tone="ink" />
                  <span className="text-[11.5px] font-bold text-ink/70">على Lime</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 rounded-card border-2 border-ink bg-butter p-4">
                <BrandMark size={48} tone="cobalt" showWordmark />
                <div className="flex items-end gap-2">
                  {[32, 40, 56].map((s) => (
                    <BrandMark key={s} size={s} tone="cobalt" />
                  ))}
                </div>
                <p className="text-[11.5px] font-bold text-ink/60">
                  يصغر لحد 32px من غير ما يفقد وضوحه
                </p>
              </div>
            </div>
          </Reveal>

          {/* ---------- الحركة ---------- */}
          <Reveal delay={0.15} className="lg:col-span-2">
            <div className="rounded-hero border-[3px] border-ink bg-ink p-5 text-cream shadow-pop-lime sm:p-7">
              <h3 className="font-lalezar text-[24px] text-cream">الحركة — 2 إلى 3 تأثيرات مستمرة في كل Viewport</h3>
              <p className="mt-1.5 text-[13.5px] font-semibold text-cream/70">
                بنحرّك transform وopacity وstrokeDashoffset بس — مفيش تحريك layout. وكله بيوقف مع
                prefers-reduced-motion.
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {motionTokens.map((m) => (
                  <li
                    key={m.name}
                    className="rounded-card border-2 border-cream/25 bg-cream/[0.06] p-3.5"
                  >
                    <p className="text-[13px] font-extrabold text-lime">{m.name}</p>
                    <p className="mt-1 font-mono text-[11.5px] text-cream/85" dir="ltr">
                      {m.value}
                    </p>
                    <p className="mt-1 text-[11.5px] font-semibold text-cream/62">{m.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* ---------- الختم المتحرك (Props حية) ---------- */}
          <Reveal delay={0.16}>
            <div className="flex h-full flex-col gap-4 rounded-hero border-[3px] border-ink bg-ink p-5 text-cream shadow-pop-lime sm:p-7">
              <div>
                <h3 className="font-lalezar text-[24px] text-cream">StickerBadge — نص قابل للتغيير</h3>
                <p className="mt-1.5 text-[13.5px] font-semibold text-cream/70">
                  ختم مسنّن 18 نقطة · r=72/62 · نص دائري على textPath r=46 · دوران 360° في 18 ثانية
                </p>
              </div>
              <div className="grid place-items-center rounded-card border-2 border-cream/25 bg-ink/40 p-4">
                <StickerBadge size={164} label={label || "MISSION EDU"} center={center || "MISSION"} centerSub="EDU" />
              </div>
              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12.5px] font-extrabold text-lime">label (النص الدائري)</span>
                  <input
                    value={label}
                    onChange={(e) => setLabel(e.target.value.slice(0, 48))}
                    className="min-h-[44px] rounded-btn border-2 border-cream/40 bg-cream px-3.5 text-[14px] font-bold text-ink outline-none focus:border-lime"
                    dir="rtl"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12.5px] font-extrabold text-lime">center (اسم البراند)</span>
                  <input
                    value={center}
                    onChange={(e) => setCenter(e.target.value.slice(0, 12))}
                    className="min-h-[44px] rounded-btn border-2 border-cream/40 bg-cream px-3.5 text-[14px] font-bold text-ink outline-none focus:border-lime"
                    dir="ltr"
                  />
                </label>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default DesignPreview;
