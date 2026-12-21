import Link from "next/link";
import { CircleHelp, Heart, MessageCircle, Video } from "lucide-react";
import { ensureSeed, getFeed } from "@/db/queries";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Avatar } from "@/components/board/PostCard";
import { cn, timeAgoAr } from "@/lib/utils";

/**
 * LatestFromBoard — قسم حي على صفحة الهبوط بيقرا من PostgreSQL مباشرةً.
 * لو القاعدة مش متاحة، القسم بيتجاهل بهدوء من غير ما يكسر الصفحة.
 */
export async function LatestFromBoard() {
  let items: Awaited<ReturnType<typeof getFeed>> = [];
  try {
    await ensureSeed();
    items = await getFeed({ limit: 3 });
  } catch {
    items = [];
  }

  if (items.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-butter py-12 sm:py-20">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="dot-pattern absolute inset-0 text-ink opacity-[0.06]" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            kicker="من اللوحة دلوقتي"
            title="أحدث اللي بيحصل بين الطلاب"
            body="دي آخر المنشورات الحقيقية من قاعدة بيانات المنصة — شروحات وطلبات مساعدة من طلاب زيك."
            tone="lime"
          />
          <Reveal delay={0.1}>
            <Link
              href="/board"
              className="press-pop inline-flex min-h-[50px] items-center gap-2 rounded-full border-[3px] border-ink bg-cobalt px-6 text-[15px] font-extrabold text-cream shadow-pop hover:bg-cobalt-dark"
            >
              كل المنشورات على اللوحة
              <span className="inline-block h-2 w-2 rotate-45 bg-lime" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-9 grid gap-5 lg:grid-cols-3">
          {items.map((post, i) => {
            const isLesson = post.kind === "lesson";
            return (
              <Reveal key={post.id} delay={0.07 * i} duration={0.6} className="h-full">
                <article className="hard-lift flex h-full flex-col gap-3 rounded-card border-[3px] border-ink bg-paper p-5 shadow-pop">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-[11.5px] font-extrabold",
                        isLesson ? "bg-cobalt text-cream" : "bg-vermilion text-ink",
                      )}
                    >
                      {isLesson ? (
                        <Video className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                      ) : (
                        <CircleHelp className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                      )}
                      {isLesson ? "شرح" : "طلب مساعدة"}
                    </span>
                    <span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-[11.5px] font-extrabold text-ink">
                      {post.subject}
                    </span>
                    {post.status === "solved" ? (
                      <span className="rounded-full border-2 border-ink bg-ink px-3 py-1 text-[11.5px] font-extrabold text-lime">
                        اتحل
                      </span>
                    ) : null}
                    <span className="mr-auto text-[11.5px] font-bold text-ink/62">
                      {timeAgoAr(post.createdAt)}
                    </span>
                  </div>

                  <h3 className="font-lalezar text-[20px] leading-snug text-ink">{post.title}</h3>
                  <p className="line-clamp-3 text-[13.5px] leading-[1.9] text-ink/75">{post.body}</p>

                  <div className="mt-auto flex items-center gap-2.5 border-t-2 border-dashed border-ink/20 pt-3">
                    <Avatar author={post.author} size={36} />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-extrabold text-ink">{post.author.name}</p>
                      <p className="truncate text-[11px] font-bold text-ink/62" dir="ltr">
                        @{post.author.handle} · {post.author.grade}
                      </p>
                    </div>
                    <span className="mr-auto flex shrink-0 items-center gap-2 text-[12px] font-extrabold text-ink/70">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5 text-vermilion" strokeWidth={2.2} aria-hidden="true" />
                        {post.likes}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle className="h-3.5 w-3.5 text-cobalt" strokeWidth={2.2} aria-hidden="true" />
                        {post.replyCount}
                      </span>
                    </span>
                  </div>

                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default LatestFromBoard;
