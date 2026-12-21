import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { LogoImage } from "@/components/brand/LogoImage";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = {
  title: "إنشاء حساب طالب",
  description: "أنشئ حسابك على MISSION EDU باستخدام اسمك ورقم موبايلك ومحافظتك واسم المستخدم وكلمة المرور.",
};

export default function RegisterPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative overflow-hidden bg-cream px-4 py-8 sm:px-6 sm:py-12">
        <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[680px]">
          <div className="mb-5 text-center">
            <LogoImage size={72} className="mx-auto" />
            <h1 className="mt-3 font-lalezar text-[clamp(1.9rem,6vw,2.8rem)] leading-tight text-ink">خلّينا نبدأ رحلتك</h1>
            <p className="mx-auto mt-2 max-w-lg text-[14px] leading-[1.9] text-ink/70">املأ بياناتك، واختار اليوزر وكلمة المرور. بعدها تقدر تنشر شرح أو تطلب مساعدة من الزمايل.</p>
          </div>
          <section className="rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-7" aria-label="نموذج إنشاء الحساب">
            <AuthForm redirectTo="/board" />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
