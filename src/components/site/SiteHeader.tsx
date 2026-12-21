"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Menu, X } from "lucide-react";
import { LogoImage } from "@/components/brand/LogoImage";
import { DailyCheckIn } from "@/components/gamification/DailyCheckIn";
import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** navbar نظيف: اللوغو فقط بدون اسم المنصة، وقائمة موبايل مختصرة. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduce = useReducedMotion();
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);
  const links = siteConfig.nav.links.map((link) => ({
    ...link,
    href: link.href.startsWith("#") && pathname !== "/" ? `/${link.href}` : link.href,
  }));
  const isActive = (href: string) => !href.includes("#") && href !== "/" && pathname.startsWith(href.split("?")[0]);

  return (
    <header className="sticky top-0 z-50 w-full">
      <DailyCheckIn />
      <OfflineBanner />
      <div className={cn("w-full border-b-[3px] border-ink bg-cream/97 backdrop-blur-md transition-shadow", scrolled && "shadow-[0_3px_0_0_#110E1F]")}>
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-3 sm:h-[72px] sm:px-6">
          <Link href="/" onClick={closeMenu} aria-label="الصفحة الرئيسية" className="shrink-0 rounded-full">
            <LogoImage size={48} priority className="h-11 w-11 sm:h-12 sm:w-12" />
          </Link>

          <nav className="mx-auto hidden items-center gap-1 xl:flex" aria-label="التنقل الرئيسي">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn("rounded-full px-3 py-2 text-[13.5px] font-bold transition-colors", isActive(link.href) ? "bg-ink text-lime" : "text-ink/80 hover:bg-butter hover:text-ink")}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ButtonLink href="/register" variant="primary" size="sm" className="hidden sm:inline-flex">
              إنشاء حساب
            </ButtonLink>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
              className="press-pop grid h-11 w-11 place-items-center rounded-btn border-[3px] border-ink bg-lime text-ink shadow-pop-sm xl:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              type="button"
              aria-label="إغلاق القائمة"
              onClick={closeMenu}
              className="fixed inset-0 top-16 z-40 bg-ink/45 sm:top-[72px] xl:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
            />
            <motion.div
              id="mobile-nav"
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-64px)] overflow-y-auto border-b-[3px] border-ink bg-cream xl:hidden"
            >
              <nav className="mx-auto flex max-w-[640px] flex-col gap-2 px-4 py-4" aria-label="قائمة الموبايل">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn("flex min-h-[52px] items-center justify-between rounded-btn border-2 px-4 text-[16px] font-extrabold", isActive(link.href) ? "border-ink bg-ink text-lime" : "border-ink/15 bg-paper text-ink active:bg-butter")}
                  >
                    {link.label}
                    <ArrowLeft className="h-4 w-4 opacity-60" />
                  </Link>
                ))}
                <div className="mt-2 grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2">
                  <ButtonLink href="/learn" variant="paper" size="md" className="w-full" onClick={closeMenu}>مسارات التعلّم</ButtonLink>
                  <ButtonLink href="/register" variant="primary" size="md" className="w-full" onClick={closeMenu}>إنشاء حساب</ButtonLink>
                </div>
              </nav>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

export default SiteHeader;
