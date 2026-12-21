"use client";

import { useState } from "react";
import { CircleHelp, MessageCircle, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { AdminPost, AdminReply } from "@/lib/admin-types";
import { cn, timeAgoAr } from "@/lib/utils";
import type { AdminAct } from "@/components/admin/AdminDashboard";

const field = "w-full rounded-btn border-2 border-ink bg-paper px-3 py-2 text-[14px] font-semibold text-ink outline-none focus:border-cobalt";

export function AdminPosts({ posts, replies, act, busy }: { posts: AdminPost[]; replies: AdminReply[]; act: AdminAct; busy: string | null }) {
  return (
    <div className="space-y-6">
      <section aria-label="إدارة المنشورات" className="grid gap-4 lg:grid-cols-2">
        {posts.length === 0 ? <p className="text-[13px] font-bold text-ink/65">مفيش منشورات لسه.</p> : null}
        {posts.map((post) => <PostCard key={post.id} post={post} act={act} busy={busy} />)}
      </section>

      <section className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-5" aria-labelledby="admin-replies-title">
        <h2 id="admin-replies-title" className="flex items-center gap-2 font-lalezar text-[20px] text-ink">
          <MessageCircle className="h-5 w-5 text-cobalt" aria-hidden="true" />
          إدارة الردود ({replies.length.toLocaleString("en-US")})
        </h2>
        <p className="mt-1 text-[12px] font-semibold text-ink/60">راجع ردود الطلاب واحذف أي رد مخالف. الحذف نهائي ولا يمكن التراجع.</p>
        {replies.length === 0 ? (
          <p className="mt-4 rounded-btn border-2 border-dashed border-ink/25 bg-cream p-4 text-center text-[13px] font-bold text-ink/60">مفيش ردود لسه.</p>
        ) : (
          <ul className="mt-4 grid gap-3 lg:grid-cols-2">
            {replies.map((reply) => (
              <li key={reply.id} className="min-w-0 rounded-btn border-2 border-ink/15 bg-cream p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border-2 border-ink bg-cobalt px-2.5 py-0.5 text-[11px] font-extrabold text-cream">@{reply.authorHandle}</span>
                  {reply.isAccepted ? <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-0.5 text-[11px] font-extrabold text-ink">إجابة مفيدة</span> : null}
                  <span className="mr-auto text-[11px] font-bold text-ink/55">{timeAgoAr(reply.createdAt)}</span>
                </div>
                <p className="mt-2 line-clamp-3 break-words text-[13px] font-semibold leading-relaxed text-ink/80">{reply.body}</p>
                <p className="mt-2 truncate text-[11.5px] font-bold text-ink/60">على منشور: {reply.postTitle}</p>
                <Button
                  type="button"
                  variant="vermilion"
                  size="sm"
                  className="mt-3"
                  disabled={busy === `deleteReply:${reply.id}`}
                  onClick={() => act({ action: "deleteReply", id: reply.id }, `حذف رد @${reply.authorHandle} نهائياً؟`)}
                  icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  iconPosition="start"
                >
                  حذف الرد
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function PostCard({ post, act, busy }: { post: AdminPost; act: AdminAct; busy: string | null }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const isBusy = (action: string) => busy === `${action}:${post.id}`;
  const hidden = post.moderationStatus === "hidden";

  return (
    <article className={cn("min-w-0 rounded-card border-2 p-4 shadow-pop-sm", hidden ? "border-vermilion bg-butter" : "border-ink/20 bg-paper")}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-1 text-[11px] font-extrabold", post.kind === "lesson" ? "bg-cobalt text-cream" : "bg-vermilion text-ink")}>
          {post.kind === "lesson" ? <Video className="h-3 w-3" aria-hidden="true" /> : <CircleHelp className="h-3 w-3" aria-hidden="true" />}
          {post.kind === "lesson" ? "شرح" : "طلب"}
        </span>
        <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-1 text-[11px] font-extrabold text-ink">{post.subject}</span>
        {hidden ? <span className="rounded-full border-2 border-ink bg-vermilion px-2.5 py-1 text-[11px] font-extrabold text-ink">مخفي</span> : null}
        <span className="mr-auto text-[11px] font-bold text-ink/60">{timeAgoAr(post.createdAt)}</span>
      </div>

      {editing ? (
        <div className="mt-3 grid gap-2">
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} aria-label="عنوان المنشور" />
          <textarea className={field} rows={5} value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} aria-label="محتوى المنشور" />
          <div className="flex gap-2">
            <Button type="button" variant="primary" size="sm" disabled={isBusy("updatePost")} onClick={async () => {
              const ok = await act({ action: "updatePost", id: post.id, title, body });
              if (ok) setEditing(false);
            }}>
              حفظ التعديل
            </Button>
            <Button type="button" variant="paper" size="sm" onClick={() => { setEditing(false); setTitle(post.title); setBody(post.body); }}>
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

      <p className="mt-2 text-[11.5px] font-bold text-ink/65">بواسطة @{post.authorHandle} · {post.status === "solved" ? "محلول" : "مفتوح"}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {!editing ? <Button type="button" variant="paper" size="sm" onClick={() => setEditing(true)}>تعديل</Button> : null}
        {hidden ? (
          <Button type="button" variant="lime" size="sm" disabled={isBusy("restorePost")} onClick={() => act({ action: "restorePost", id: post.id })}>إظهار</Button>
        ) : (
          <Button type="button" variant="vermilion" size="sm" disabled={isBusy("hidePost")} onClick={() => act({ action: "hidePost", id: post.id })}>إخفاء</Button>
        )}
        {post.status === "open" ? (
          <Button type="button" variant="paper" size="sm" disabled={isBusy("solvePost")} onClick={() => act({ action: "solvePost", id: post.id })}>علّمه محلول</Button>
        ) : (
          <Button type="button" variant="paper" size="sm" disabled={isBusy("reopenPost")} onClick={() => act({ action: "reopenPost", id: post.id })}>إعادة فتح</Button>
        )}
        <Button type="button" variant="ink" size="sm" disabled={isBusy("deletePost")} onClick={() => act({ action: "deletePost", id: post.id }, "حذف المنشور نهائياً مع ردوده؟")}>حذف</Button>
      </div>
    </article>
  );
}

export default AdminPosts;
