import type { Metadata } from "next";
import { Gamepad2, House, Search } from "lucide-react";
import { LogoImage } from "@/components/brand/LogoImage";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "الصفحة مش موجودة",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="relative grid min-h-[70dvh] place-items-center overflow-hidden bg-cream px-4 py-14">
        <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
        <section className="relative w-full max-w-[560px] rounded-hero border-[3px] border-ink bg-paper p-6 text-center shadow-pop sm:p-10">
          <LogoImage size={72} className="mx-auto" />
          <p className="mt-4 font-lalezar text-[64px] leading-none text-cobalt" dir="ltr">404</p>
          <h1 className="mt-2 font-lalezar text-[26px] leading-tight text-ink">الصفحة دي مش موجودة</h1>
          <p className="mt-3 text-[14px] leading-[1.9] text-ink/75">
            ممكن الرابط يكون اتغيّر أو اتكتب غلط. ارجع للرئيسية أو كمّل مذاكرتك من اللوحة.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <ButtonLink href="/" variant="primary" size="md" icon={<House className="h-4 w-4" />} iconPosition="start">
              الرئيسية
            </ButtonLink>
            <ButtonLink href="/board" variant="paper" size="md" icon={<Search className="h-4 w-4" />} iconPosition="start">
              لوحة الطلاب
            </ButtonLink>
            <ButtonLink href="/game" variant="lime" size="md" icon={<Gamepad2 className="h-4 w-4" />} iconPosition="start">
              العب أوفلاين
            </ButtonLink>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
