import { pageMeta } from "@/lib/seo";
import { AuthForm } from "@/components/auth/AuthForm";
import { LogoImage } from "@/components/brand/LogoImage";
import { PlayerCard } from "@/components/gamification/PlayerCard";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ButtonLink } from "@/components/ui/Button";
import { getCurrentStudent } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = pageMeta("إنشاء حساب طالب", "أنشئ حسابك على MISSION EDU باستخدام اسمك ورقم موبايلك ومحافظتك واسم المستخدم وكلمة المرور.");

export default async function RegisterPage() {
  const me = await getCurrentStudent();

  return (
    <>
      <SiteHeader />
      <main className="relative overflow-hidden bg-cream px-4 py-8 sm:px-6 sm:py-12">
        <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[680px]">
          {me ? (
            <section className="space-y-5 rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-7" aria-label="حسابك الحالي">
              <div className="text-center">
                <span className="inline-flex rounded-full border-2 border-ink bg-lime px-3.5 py-1 text-[12px] font-extrabold text-ink">
                  أنت مسجّل دخول بالفعل
                </span>
                <h1 className="mt-3 font-lalezar text-[28px] leading-tight text-ink">أهلاً بيك يا {me.name}</h1>
              </div>
              <PlayerCard
                name={me.name}
                handle={me.handle}
                grade={me.grade}
                gender={me.gender}
                governorate={me.governorate ?? me.city}
                avatarKey={me.avatarKey}
                points={me.points}
                streakCount={me.streakCount}
              />
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <ButtonLink href="/board" variant="primary" size="md" className="w-full">
                  ادخل لوحة الطلاب
                </ButtonLink>
                <ButtonLink href="/me" variant="lime" size="md" className="w-full">
                  ملفي الشخصي ونقاطي
                </ButtonLink>
              </div>
            </section>
          ) : (
            <>
              <div className="mb-5 text-center">
                <LogoImage size={72} className="mx-auto" />
                <h1 className="mt-3 font-lalezar text-[clamp(1.9rem,6vw,2.8rem)] leading-tight text-ink">خلّينا نبدأ رحلتك</h1>
                <p className="mx-auto mt-2 max-w-lg text-[14px] leading-[1.9] text-ink/70">
                  املأ بياناتك، واختار اليوزر وكلمة المرور. بعدها تقدر تنشر شرح أو تطلب مساعدة من الزمايل.
                </p>
              </div>
              <section className="rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-7" aria-label="نموذج إنشاء الحساب">
                <AuthForm redirectTo="/board" />
              </section>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
