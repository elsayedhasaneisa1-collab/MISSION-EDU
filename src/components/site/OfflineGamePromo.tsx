import Link from "next/link";
import { ArrowLeft, Sparkles, Trophy } from "lucide-react";

/** بطاقة تعريف بلعبة أوفلاين المستقلة، من غير أي طلبات أثناء اللعب. */
export function OfflineGamePromo() {
  return (
    <section className="relative overflow-hidden bg-butter px-4 py-12 sm:px-6 sm:py-16" aria-labelledby="offline-game-title">
      <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.06]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-[1100px] items-center gap-6 rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <span className="tilt-a inline-flex items-center gap-2 rounded-full border-2 border-ink bg-lime px-3.5 py-1.5 text-[12px] font-extrabold text-ink shadow-pop-sm">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            استراحة ذكية · من غير نت
          </span>
          <h2 id="offline-game-title" className="mt-4 font-lalezar text-[clamp(1.8rem,5vw,2.8rem)] leading-tight text-ink">
            العب «كلمة السر» أوفلاين
          </h2>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.9] text-ink/75">
            خمّن كلمات عربية من تلميحات سريعة، واجمع نقاط وأفضل نتيجة على جهازك. اللعبة بتشتغل بالكامل أوفلاين بعد أول فتح، ومن غير ما تأثر على نقاط المنصة.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-[12px] font-extrabold text-ink">
            <li className="rounded-full border-2 border-ink bg-cream px-3 py-1">12 كلمة وتلميح</li>
            <li className="rounded-full border-2 border-ink bg-cream px-3 py-1">لوحة حروف عربية</li>
            <li className="rounded-full border-2 border-ink bg-cream px-3 py-1">أفضل نتيجة محفوظة</li>
          </ul>
        </div>
        <div className="flex flex-col items-center gap-3 lg:pl-6">
          <span className="grid h-24 w-24 place-items-center rounded-[26px] border-[3px] border-ink bg-cobalt text-lime shadow-pop">
            <Trophy className="h-11 w-11" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <Link
            href="/offline-game.html"
            className="press-pop inline-flex min-h-[50px] items-center gap-2 rounded-full border-[3px] border-ink bg-lime px-6 text-[15px] font-extrabold text-ink shadow-pop"
          >
            ابدأ اللعب
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default OfflineGamePromo;
