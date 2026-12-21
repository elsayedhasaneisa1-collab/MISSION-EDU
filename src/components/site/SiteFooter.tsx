import Link from "next/link";
import { LogoImage } from "@/components/brand/LogoImage";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { SocialIcon, type SocialId } from "@/components/brand/SocialIcon";
import { siteConfig } from "@/lib/site-config";
import { getActiveSocialLinks } from "@/db/social";
import { cn } from "@/lib/utils";

const SOCIAL_TONE: Record<string, string> = {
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

export async function SiteFooter() {
  const { footer, brand } = siteConfig;
  const socials = await getActiveSocialLinks();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t-[3px] border-ink bg-ink text-cream">
      <div className="dot-pattern pointer-events-none absolute inset-0 text-cream opacity-[0.07]" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1240px] px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid gap-9 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <Link href="/" className="inline-flex items-center gap-3" aria-label={brand.name}>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] border-2 border-ink bg-cream shadow-pop-lime">
                <LogoImage size={44} />
              </span>
              <span className="font-lalezar text-[24px] leading-none text-cream">
                <span dir="ltr">MISSION <span className="text-tangerine">EDU</span></span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-[14px] leading-[1.95] text-cream/70">{footer.about}</p>
            <p className="mt-5 font-aref text-lg text-lime">{brand.tagline}</p>
            <div className="mt-5">
              <InstallPrompt />
            </div>

            {socials.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target={social.url.startsWith("http") ? "_blank" : undefined}
                    rel={social.url.startsWith("http") ? "noreferrer noopener" : undefined}
                    aria-label={social.label}
                    title={social.label}
                    className={cn(
                      "press-pop grid h-11 w-11 place-items-center rounded-full border-2 border-ink shadow-pop-sm",
                      SOCIAL_TONE[social.platform] ?? "bg-cream text-ink",
                    )}
                  >
                    <SocialIcon id={(social.platform as SocialId) ?? "globe"} size={20} />
                  </a>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-btn border-2 border-dashed border-cream/25 px-3 py-2 text-[12px] font-bold text-cream/55">
                روابط التواصل والسوشيال تظهر هنا بعد إضافتها من لوحة المالك.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-7 sm:grid-cols-3 sm:gap-8">
            {footer.columns.map((col) => (
              <nav key={col.title} aria-label={col.title} className="min-w-0">
                <h3 className="font-lalezar text-[18px] text-lime">{col.title}</h3>
                <ul className="mt-3.5 flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.label} className="min-w-0">
                      <Link
                        href={link.href}
                        className="group inline-flex max-w-full items-center gap-2 text-[13.5px] font-semibold text-cream/72 transition-colors hover:text-cream"
                      >
                        <span className="inline-block h-1.5 w-1.5 shrink-0 rotate-45 bg-vermilion transition-transform group-hover:scale-150" aria-hidden="true" />
                        <span className="truncate">{link.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t-2 border-dashed border-cream/20 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-[12.5px] font-semibold leading-relaxed text-cream/60">
            © {year} {brand.name} — {footer.rights}. صُمم وطُوّر بواسطة{" "}
            <span className="font-lalezar text-[15px] text-lime">{brand.owner}</span>
          </p>
          <ul className="flex flex-wrap items-center gap-2">
            {footer.legal.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-[34px] items-center rounded-full border-2 border-cream/25 px-3 py-1 text-[12px] font-bold text-cream/70 transition-colors hover:border-lime hover:text-lime"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
