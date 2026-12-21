"use client";

import { useMemo, useState } from "react";
import { CircleHelp, MessageCircle, Search, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { AdminPost, AdminReply } from "@/lib/admin-types";
import { cn, timeAgoAr } from "@/lib/utils";
import type { AdminAct } from "@/components/admin/AdminDashboard";

const field = "w-full rounded-btn border-2 border-ink bg-paper px-3 py-2 text-[14px] font-semibold text-ink outline-none focus:border-cobalt";

type FilterKind = "all" | "lesson" | "request" | "hidden";
type SectionView = "posts" | "replies";

export function AdminPosts({
  posts,
  replies,
  act,
  busy,
}: {
  posts: AdminPost[];
  replies: AdminReply[];
  act: AdminAct;
  busy: string | null;
}) {
  const [view, setView] = useState<SectionView>("posts");
  const [filter, setFilter] = useState<FilterKind>("all");
  const [search, setSearch] = useState("");

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (filter === "lesson" && p.kind !== "lesson") return false;
      if (filter === "request" && p.kind !== "request") return false;
      if (filter === "hidden" && p.moderationStatus !== "hidden") return false;
      if (!q) return true;
      return `${p.title} ${p.body} ${p.subject} ${p.authorHandle} ${p.authorName}`.toLowerCase().includes(q);
    });
  }, [posts, filter, search]);

  const filteredReplies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return replies;
    return replies.filter((r) => `${r.body} ${r.postTitle} ${r.authorHandle} ${r.authorName}`.toLowerCase().includes(q));
  }, [replies, search]);

  return (
    <section aria-label="إدارة المحتوى والردود" className="space-y-4">
      <div className="flex flex-col gap-3 rounded-card border-2 border-ink bg-butter p-3.5 shadow-pop-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setView("posts")}
            aria-pressed={view === "posts"}
            className={cn(
              "press-pop inline-flex min-h-[40px] items-center gap-2 rounded-full border-2 border-ink px-4 text-[13px] font-extrabold shadow-pop-sm",
              view === "posts" ? "bg-cobalt text-cream" : "bg-paper text-ink",
            )}
          >
            <Video className="h-4 w-4" aria-hidden="true" />
            المنشورات ({posts.length.toLocaleString("en-US")})
          </button>
          <button
            type="button"
            onClick={() => setView("replies")}
            aria-pressed={view === "replies"}
            className={cn(
              "press-pop inline-flex min-h-[40px] items-center gap-2 rounded-full border-2 border-ink px-4 text-[13px] font-extrabold shadow-pop-sm",
              view === "replies" ? "bg-cobalt text-cream" : "bg-paper text-ink",
            )}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            الردود ({replies.length.toLocaleString("en-US")})
          </button>
        </div>

        <label className="relative block">
          <span className="sr-only">ابحث في المحتوى</span>
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/60" aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={view === "posts" ? "ابحث في العنوان أو المادة أو اسم الطالب…" : "ابحث في الردود أو اسم الطالب…"}
            className={`${field} min-h-[44px] pr-9`}
          />
        </label>

        {view === "posts" ? (
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: "الكل" },
                { id: "lesson", label: "شروحات" },
                { id: "request", label: "طلبات" },
                { id: "hidden", label: "مخفي" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                aria-pressed={filter === opt.id}
                className={cn(
                  "press-pop min-h-[36px] rounded-full border-2 border-ink px-3.5 text-[12px] font-extrabold",
                  filter === opt.id ? "bg-ink text-lime" : "bg-paper text-ink",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {view === "posts" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredPosts.length === 0 ? <p className="text-[13px] font-bold text-ink/65">مفيش منشورات مطابقة.</p> : null}
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} act={act} busy={busy} />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filteredReplies.length === 0 ? <p className="text-[13px] font-bold text-ink/65">مفيش ردود حالياً.</p> : null}
          {filteredReplies.map((reply) => (
            <article key={reply.id} className="min-w-0 rounded-card border-2 border-ink/20 bg-paper p-4 shadow-pop-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13px] font-extrabold text-ink">{reply.authorName}</span>
                <span className="text-[11.5px] font-bold text-ink/60" dir="ltr">
                  @{reply.authorHandle}
                </span>
                {reply.isAccepted ? (
                  <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-0.5 text-[10.5px] font-extrabold text-ink">
                    إجابة مفيدة
                  </span>
                ) : null}
                <span className="mr-auto text-[11px] font-bold text-ink/55" suppressHydrationWarning>
                  {timeAgoAr(reply.createdAt)}
                </span>
              </div>
              <p className="mt-1 truncate text-[11.5px] font-bold text-cobalt">على: {reply.postTitle}</p>
              <p className="mt-2 whitespace-pre-line break-words text-[13px] font-semibold leading-relaxed text-ink/80">{reply.body}</p>
              <div className="mt-3 flex justify-end">
                <Button
                  type="button"
                  variant="vermilion"
                  size="sm"
                  disabled={busy === `deleteReply:${reply.id}`}
                  onClick={() => act({ action: "deleteReply", id: reply.id }, "حذف هذا الرد نهائياً من المنشور؟")}
                  icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  iconPosition="start"
                >
                  حذف الرد
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function PostCard({ post, act, busy }: { post: AdminPost; act: AdminAct; busy: string | null }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const isBusy = (action: string) => busy === `${action}:${post.id}`;
  const hidden = post.moderationStatus === "hidden";

  const startEdit = () => {
    setTitle(post.title);
    setBody(post.body);
    setEditing(true);
  };

  return (
    <article className={cn("min-w-0 rounded-card border-2 p-4 shadow-pop-sm", hidden ? "border-vermilion bg-butter" : "border-ink/20 bg-paper")}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-1 text-[11px] font-extrabold", post.kind === "lesson" ? "bg-cobalt text-cream" : "bg-vermilion text-ink")}>
          {post.kind === "lesson" ? <Video className="h-3 w-3" aria-hidden="true" /> : <CircleHelp className="h-3 w-3" aria-hidden="true" />}
          {post.kind === "lesson" ? "شرح" : "طلب"}
        </span>
        <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-1 text-[11px] font-extrabold text-ink">{post.subject}</span>
        {hidden ? <span className="rounded-full border-2 border-ink bg-vermilion px-2.5 py-1 text-[11px] font-extrabold text-ink">مخفي</span> : null}
        <span className="mr-auto text-[11px] font-bold text-ink/60" suppressHydrationWarning>
          {timeAgoAr(post.createdAt)}
        </span>
      </div>

      {editing ? (
        <div className="mt-3 grid gap-2">
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} aria-label="عنوان المنشور" />
          <textarea className={field} rows={5} value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} aria-label="محتوى المنشور" />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={isBusy("updatePost")}
              onClick={async () => {
                const ok = await act({ action: "updatePost", id: post.id, title, body });
                if (ok) setEditing(false);
              }}
            >
              حفظ التعديل
            </Button>
            <Button
              type="button"
              variant="paper"
              size="sm"
              onClick={() => {
                setEditing(false);
                setTitle(post.title);
                setBody(post.body);
              }}
            >
              إلغاء
            </Button>
          </div>
        </div>
      ) : (
        <>
          <h3 className="mt-3 break-words font-lalezar text-[17px] leading-snug text-ink">{post.title}</h3>
          <p className="mt-1 line-clamp-3 break-words text-[12.5px] font-semibold leading-relaxed text-ink/75">{post.body}</p>
        </>
      )}

      <p className="mt-2 text-[11.5px] font-bold text-ink/65">
        بواسطة @{post.authorHandle} · {post.status === "solved" ? "محلول" : "مفتوح"}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {!editing ? (
          <Button type="button" variant="paper" size="sm" onClick={startEdit}>
            تعديل
          </Button>
        ) : null}
        {hidden ? (
          <Button type="button" variant="lime" size="sm" disabled={isBusy("restorePost")} onClick={() => act({ action: "restorePost", id: post.id })}>
            إظهار
          </Button>
        ) : (
          <Button type="button" variant="vermilion" size="sm" disabled={isBusy("hidePost")} onClick={() => act({ action: "hidePost", id: post.id })}>
            إخفاء
          </Button>
        )}
        {post.status === "open" ? (
          <Button type="button" variant="paper" size="sm" disabled={isBusy("solvePost")} onClick={() => act({ action: "solvePost", id: post.id })}>
            علّمه محلول
          </Button>
        ) : (
          <Button type="button" variant="paper" size="sm" disabled={isBusy("reopenPost")} onClick={() => act({ action: "reopenPost", id: post.id })}>
            إعادة فتح
          </Button>
        )}
        <Button type="button" variant="ink" size="sm" disabled={isBusy("deletePost")} onClick={() => act({ action: "deletePost", id: post.id }, "حذف المنشور نهائياً مع ردوده؟")}>
          حذف
        </Button>
      </div>
    </article>
  );
}

export default AdminPosts;
