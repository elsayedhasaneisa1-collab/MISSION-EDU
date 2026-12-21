"use client";

import Link from "next/link";
import { LogoImage } from "@/components/brand/LogoImage";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const SOCIAL_TONE: Record<string, string> = {
  whatsapp: "bg-lime text-ink",
  facebook: "bg-cobalt text-cream",
  instagram: "bg-vermilion text-ink",
  tiktok: "bg-cream text-ink",
  youtube: "bg-tangerine text-ink",
  googlemaps: "bg-paper text-cobalt",
};

export function SiteFooter() {
  const { footer, brand, socials } = siteConfig;
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t-[3px] border-ink bg-ink text-cream">
      <div className="dot-pattern pointer-events-none absolute inset-0 text-cream opacity-[0.07]" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3" aria-label={brand.name}>
              <span className="grid h-14 w-14 place-items-center rounded-[18px] border-2 border-ink bg-cream shadow-pop-lime">
                <LogoImage size={44} />
              </span>
              <span className="font-lalezar text-[24px] leading-none text-cream">
                <span dir="ltr">MISSION <span className="text-tangerine">EDU</span></span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-[14px] leading-[1.95] text-cream/70">{footer.about}</p>

            <p className="mt-5 font-aref text-lg text-lime">{brand.tagline}</p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={s.label}
                  title={s.label}
                  className={cn(
                    "press-pop grid h-11 w-11 place-items-center rounded-full border-2 border-ink shadow-pop-sm",
                    SOCIAL_TONE[s.id] ?? "bg-cream text-ink",
                  )}
                >
                  <SocialIcon id={s.id} size={20} />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footer.columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="font-lalezar text-[18px] text-lime">{col.title}</h3>
                <ul className="mt-3.5 flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-2 text-[13.5px] font-semibold text-cream/72 transition-colors hover:text-cream"
                      >
                        <span
                          className="inline-block h-1.5 w-1.5 rotate-45 bg-vermilion transition-transform group-hover:scale-150"
                          aria-hidden="true"
                        />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-11 flex flex-col gap-4 border-t-2 border-dashed border-cream/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] font-semibold text-cream/60">
            © {year} {brand.name} — {footer.rights}. صُمم وطُوّر بواسطة{" "}
            <span className="font-lalezar text-[15px] text-lime">{brand.owner}</span>
          </p>
          <ul className="flex flex-wrap items-center gap-2">
            {footer.legal.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className="rounded-full border-2 border-cream/25 px-3 py-1 text-[12px] font-bold text-cream/70 transition-colors hover:border-lime hover:text-lime"
                >
                  {l.label}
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
