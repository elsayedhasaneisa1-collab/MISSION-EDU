"use client";

import { House, RefreshCw } from "lucide-react";
import { LogoImage } from "@/components/brand/LogoImage";
import { Button, ButtonLink } from "@/components/ui/Button";

/**
 * صفحة خطأ عامة. الرسالة الفنية لا تُعرض للمستخدم (منع تسريب تفاصيل السيرفر).
 */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-cream px-4 py-14">
      <section className="w-full max-w-[520px] rounded-hero border-[3px] border-ink bg-paper p-6 text-center shadow-pop sm:p-10">
        <LogoImage size={68} className="mx-auto" />
        <h1 className="mt-4 font-lalezar text-[26px] leading-tight text-ink">حصلت مشكلة مؤقتة</h1>
        <p className="mt-3 text-[14px] leading-[1.9] text-ink/75">
          إحنا شغالين على حلها. جرّب تاني، ولو فضلت المشكلة ارجع للرئيسية.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button type="button" variant="primary" size="md" onClick={reset} icon={<RefreshCw className="h-4 w-4" />} iconPosition="start">
            جرّب تاني
          </Button>
          <ButtonLink href="/" variant="paper" size="md" icon={<House className="h-4 w-4" />} iconPosition="start">
            الرئيسية
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
