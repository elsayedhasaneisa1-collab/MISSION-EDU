import { ArrowLeft } from "lucide-react";
import { SocialIcon, type SocialId } from "@/components/brand/SocialIcon";
import { StickerBadge } from "@/components/brand/StickerBadge";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/site-config";
import { getActiveSocialLinks } from "@/db/social";
import { cn } from "@/lib/utils";

const TONE: Record<string, string> = {
  whatsapp: "bg-lime text-ink",
  facebook: "bg-cobalt text-cream",
  instagram: "bg-vermilion text-ink",
  tiktok: "bg-cream text-ink",
  youtube: "bg-tangerine text-ink",
  telegram: "bg-cobalt text-cream",
  googlemaps: "bg-paper text-cobalt",
  phone: "bg-cobalt text-lime",
  email: "bg-lime text-ink",
};

export async function FinalCta() {
  const { cta } = siteConfig;
  const socials = await getActiveSocialLinks();

  return (
    <section id="contact" className="relative scroll-mt-28 bg-cream px-4 py-12 sm:px-6 sm:py-24">
      <div className="relative mx-auto max-w-[1240px]">
        <Reveal duration={0.75}>
          <div className="relative overflow-hidden rounded-hero border-[3px] border-ink bg-ink p-5 shadow-pop-lime sm:p-10">
            <div className="dot-pattern pointer-events-none absolute inset-0 text-cream opacity-[0.09]" aria-hidden="true" />
            <div className="blob-cobalt pointer-events-none absolute -left-16 -top-16 h-72 w-72" aria-hidden="true" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <span className="tilt-a inline-flex rounded-full border-2 border-lime bg-transparent px-4 py-1.5 text-[12.5px] font-extrabold text-lime">
                  يلا نبدأ سوا
                </span>
                <h2 className="mt-4 font-lalezar text-[clamp(2rem,6vw,3.4rem)] leading-[1.15] text-cream">
                  {cta.heading}
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-[2] text-cream/85 sm:text-[16.5px]">
                  {cta.body}
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <ButtonLink href={cta.primary.href} variant="lime" size="lg" className="w-full shadow-[6px_6px_0_0_#FAF6EE] sm:w-auto">
                    {cta.primary.label}
                  </ButtonLink>
                  <ButtonLink
                    href={cta.secondary.href}
                    variant="ghost"
                    size="lg"
                    className="w-full border-cream/50 text-cream hover:border-cream hover:bg-cream/10 sm:w-auto"
                  >
                    {cta.secondary.label}
                  </ButtonLink>
                </div>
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

            {socials.length > 0 ? (
              <div className="relative mt-8 grid gap-3 border-t-2 border-dashed border-cream/25 pt-7 sm:grid-cols-2 lg:grid-cols-4">
                {socials.slice(0, 4).map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target={social.url.startsWith("http") ? "_blank" : undefined}
                    rel={social.url.startsWith("http") ? "noreferrer noopener" : undefined}
                    className="group flex min-w-0 items-center gap-3 rounded-card border-2 border-cream/25 bg-cream/[0.06] p-3.5 transition-colors hover:border-lime"
                  >
                    <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border-2 border-ink", TONE[social.platform] ?? "bg-cream text-ink")}>
                      <SocialIcon id={(social.platform as SocialId) ?? "globe"} size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11.5px] font-extrabold text-lime">{social.label}</span>
                      <span className="block truncate text-[13px] font-bold text-cream/85" dir="ltr">
                        {social.url.replace(/^https?:\/\//, "").replace(/^mailto:/, "").replace(/^tel:/, "")}
                      </span>
                    </span>
                    <ArrowLeft className="mr-auto h-4 w-4 shrink-0 text-lime opacity-0 transition-opacity group-hover:opacity-100" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="relative mt-8 rounded-card border-2 border-dashed border-cream/25 p-4 text-center text-[13px] font-bold text-cream/60">
                روابط التواصل والسوشيال ستظهر هنا بعد أن يضيفها المالك من لوحة الإدارة.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FinalCta;
