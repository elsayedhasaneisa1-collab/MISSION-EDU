import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { PrintButton } from "@/components/me/PrintButton";
import { LogoImage } from "@/components/brand/LogoImage";
import { getCurrentStudent } from "@/lib/session";
import { avatarSrc, levelInfo } from "@/lib/gamification";
import { getStudentStats } from "@/db/engagement";

export const dynamic = "force-dynamic";

export const metadata = { title: "شهادة إنجاز", robots: { index: false, follow: false } };

export default async function CertificatePage() {
  const me = await getCurrentStudent();
  if (!me) {
    return (
      <main className="grid min-h-dvh place-items-center bg-cream px-4 py-10">
        <section className="w-full max-w-[480px] rounded-hero border-[3px] border-ink bg-paper p-6 text-center shadow-pop">
          <h1 className="font-lalezar text-[26px] text-ink">سجّل دخولك عشان تستخرج شهادتك</h1>
          <div className="mt-5">
            <ButtonLink href="/register" variant="primary" size="md">الدخول / إنشاء حساب</ButtonLink>
          </div>
        </section>
      </main>
    );
  }

  const info = levelInfo(me.points);
  const stats = await getStudentStats(me.id);
  const today = new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeZone: "Africa/Cairo" }).format(new Date());
  const isFemale = me.gender === "female";
  const title = isFemale ? "الطالبة" : "الطالب";
  const verb = isFemale ? "قد بلغت" : "قد بلغ";
  const joined = isFemale ? "وشاركت" : "وشارك";
  const continued = isFemale ? "واستمرت" : "واستمر";

  return (
    <main className="relative min-h-dvh overflow-hidden bg-cream px-4 py-8 print:bg-white print:p-0">
      <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05] print:hidden" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[860px]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <h1 className="font-lalezar text-[clamp(1.7rem,5vw,2.4rem)] text-ink">شهادة إنجاز</h1>
          <div className="flex flex-wrap items-center gap-2">
            <PrintButton />
            <Link href="/me" className="rounded-full border-2 border-ink bg-paper px-4 py-2 text-[12.5px] font-extrabold text-ink">رجوع لملفي</Link>
          </div>
        </div>

        <article className="relative overflow-hidden rounded-hero border-[4px] border-ink bg-paper p-6 text-center shadow-pop print:shadow-none sm:p-10">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-3 bg-cobalt" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-lime" aria-hidden="true" />
          <LogoImage size={84} className="mx-auto mt-2" />
          <p className="mt-3 font-lalezar text-[26px] leading-none text-ink">MISSION EDU</p>
          <p className="mt-2 font-aref text-lg text-vermilion">شهادة تقدير وإنجاز</p>
          <p className="mx-auto mt-5 max-w-xl text-[14px] font-semibold leading-[1.9] text-ink/70">تشهد منصة MISSION EDU بأن <span className="font-extrabold text-ink">{title}</span></p>
          <div className="mt-4 flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatarSrc(me.avatarKey, me.gender)} alt="" width={88} height={88} className="h-[88px] w-[88px] rounded-full border-[3px] border-ink bg-paper" />
            <p className="font-lalezar text-[clamp(1.8rem,6vw,2.6rem)] leading-tight text-cobalt">{me.name}</p>
            <p className="text-[12.5px] font-bold text-ink/55" dir="ltr">@{me.handle}</p>
          </div>
          <p className="mx-auto mt-5 max-w-2xl text-[14px] font-semibold leading-[2] text-ink/80">
            {verb} المستوى {info.level.toLocaleString("ar-EG")} ({info.tier.title}) برصيد{" "}
            {me.points.toLocaleString("en-US")} نقطة، {joined} في {stats.lessons.toLocaleString("ar-EG")} شرح و{stats.replies.toLocaleString("ar-EG")} رد مع زملائه، {continued} {me.longestStreak.toLocaleString("ar-EG")} يوم متواصل.
          </p>
          <div className="mx-auto mt-7 grid max-w-lg grid-cols-3 gap-3 text-center">
            {[
              { label: "المستوى", value: info.level.toLocaleString("ar-EG") },
              { label: "النقاط", value: me.points.toLocaleString("en-US") },
              { label: "أطول استريك", value: me.longestStreak.toLocaleString("ar-EG") },
            ].map((item) => (
              <div key={item.label} className="rounded-card border-2 border-ink bg-cream p-3">
                <p className="font-lalezar text-[24px] leading-none text-ink">{item.value}</p>
                <p className="mt-1 text-[11.5px] font-extrabold text-ink/65">{item.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t-2 border-dashed border-ink/25 pt-4 text-[12px] font-bold text-ink/70">
            <span>تاريخ الإصدار: {today}</span>
            <span className="font-lalezar text-[16px] text-ink">EL-sayed Hasan — مؤسس المنصة</span>
          </div>
        </article>
        <p className="mt-4 text-center text-[11.5px] font-semibold text-ink/55 print:hidden">
          الشهادة تحفيزية وتوضح تقدمك داخل المنصة، ويمكن حفظها PDF من نافذة الطباعة.
        </p>
      </div>
    </main>
  );
}
