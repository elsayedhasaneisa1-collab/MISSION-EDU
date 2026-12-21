"use client";

import { useState } from "react";
import {
  Bookmark,
  CircleCheck,
  CircleHelp,
  ExternalLink,
  Heart,
  MessageCircle,
  Play,
  Send,
  Sparkles,
  Video,
} from "lucide-react";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { cn, timeAgoAr, youtubeEmbedUrl, youtubeWatchUrl } from "@/lib/utils";
import type { FeedAuthor, FeedPost } from "@/lib/board-types";
import { TONE_CLASS } from "@/lib/board-types";

export function Avatar({ author, size = 44 }: { author: FeedAuthor; size?: number }) {
  const initials = author.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full border-2 border-ink font-lalezar shadow-pop-sm",
        TONE_CLASS[author.tone] ?? TONE_CLASS.cobalt,
      )}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function PostCard({
  post,
  me,
  onReact,
  onReply,
  onAccept,
  onToggleStatus,
  onRequireAuth,
}: {
  post: FeedPost;
  me: FeedAuthor | null;
  onReact: (postId: string, kind: "like" | "save") => void;
  onReply: (postId: string, body: string, youtubeUrl?: string) => Promise<boolean>;
  onAccept: (replyId: string) => Promise<boolean>;
  onToggleStatus: (postId: string, status: "open" | "solved") => Promise<boolean>;
  onRequireAuth: () => void;
}) {
  const [showVideo, setShowVideo] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [replyUrl, setReplyUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const isLesson = post.kind === "lesson";
  const isOwner = me?.id === post.author.id;
  const solved = post.status === "solved";

  const guard = () => {
    if (!me) {
      onRequireAuth();
      return false;
    }
    return true;
  };

  const submitReply = async () => {
    if (!guard()) return;
    if (replyBody.trim().length < 3) return;
    setBusy(true);
    const ok = await onReply(post.id, replyBody.trim(), replyUrl.trim() || undefined);
    setBusy(false);
    if (ok) {
      setReplyBody("");
      setReplyUrl("");
      setShowReplies(true);
    }
  };

  return (
    <article
      className={cn(
        "flex h-full flex-col gap-3.5 rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-5",
        solved && "bg-butter/60",
      )}
    >
      {/* رأس البطاقة */}
      <header className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-[11.5px] font-extrabold shadow-pop-sm",
            isLesson ? "bg-cobalt text-cream" : "bg-vermilion text-ink",
          )}
        >
          {isLesson ? <Video className="h-3.5 w-3.5" strokeWidth={2.2} /> : <CircleHelp className="h-3.5 w-3.5" strokeWidth={2.2} />}
          {isLesson ? "شرح فيديو" : "طلب مساعدة"}
        </span>

        <span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-[11.5px] font-extrabold text-ink">
          {post.subject}
        </span>

        {solved ? (
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-ink px-3 py-1 text-[11.5px] font-extrabold text-lime">
            <CircleCheck className="h-3.5 w-3.5" strokeWidth={2.4} />
            اتحل
          </span>
        ) : null}

        <span className="mr-auto text-[11.5px] font-bold text-ink/62">{timeAgoAr(post.createdAt)}</span>
      </header>

      {/* العنوان */}
      <h3 className="font-lalezar text-[21px] leading-snug text-ink">{post.title}</h3>

      {/* التفاصيل */}
      <div>
        <p
          className={cn(
            "whitespace-pre-line text-[14px] leading-[1.95] text-ink/80",
            !expanded && "line-clamp-3",
          )}
        >
          {post.body}
        </p>
        {post.body.length > 150 ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-1 text-[12.5px] font-extrabold text-cobalt underline decoration-cobalt/40 underline-offset-4 hover:decoration-cobalt"
          >
            {expanded ? "اقفل التفاصيل" : "اقرأ التفاصيل كلها"}
          </button>
        ) : null}
      </div>

      {/* الفيديو */}
      {isLesson && post.videoId ? (
        <div className="overflow-hidden rounded-btn border-2 border-ink bg-ink">
          {showVideo ? (
            <div className="aspect-video w-full">
              <iframe
                src={youtubeEmbedUrl(post.videoId)}
                title={post.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowVideo(true)}
              className="group flex w-full items-center gap-3 bg-cobalt px-4 py-4 text-right"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream transition-transform group-hover:scale-105">
                <Play className="mr-[-2px] h-5 w-5 fill-vermilion text-vermilion" strokeWidth={2} />
              </span>
              <span className="min-w-0">
                <span className="block font-lalezar text-[16px] text-cream">اتفرج على الشرح جوه المنصة</span>
                <span className="block truncate text-[12px] font-bold text-lime">
                  مشغل يوتيوب مدمج · من غير ما تسيب اللوحة
                </span>
              </span>
            </button>
          )}
        </div>
      ) : null}

      {/* الوسوم */}
      {post.tags.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border-2 border-ink/25 bg-cream px-2.5 py-0.5 text-[11.5px] font-bold text-ink/70"
            >
              #{tag}
            </li>
          ))}
        </ul>
      ) : null}

      {/* صاحب المنشور */}
      <div className="flex items-center gap-3 rounded-btn border-2 border-ink/15 bg-cream p-2.5">
        <Avatar author={post.author} size={42} />
        <div className="min-w-0">
          <p className="truncate font-lalezar text-[16px] leading-tight text-ink">{post.author.name}</p>
          <p className="truncate text-[11.5px] font-bold text-ink/62" dir="ltr">
            @{post.author.handle} · {post.author.grade}
          </p>
        </div>
        <span className="mr-auto inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-tangerine px-2.5 py-1 text-[11.5px] font-extrabold text-ink">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={2.4} />
          {post.author.points}
        </span>
      </div>

      {/* أشرطة التفاعل */}
      <div className="mt-auto flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/20 pt-3.5">
        <button
          type="button"
          onClick={() => (guard() ? onReact(post.id, "like") : undefined)}
          aria-pressed={post.likedByViewer}
          className={cn(
            "press-pop inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-ink px-3.5 text-[13px] font-extrabold shadow-pop-sm",
            post.likedByViewer ? "bg-vermilion text-ink" : "bg-paper text-ink hover:bg-butter",
          )}
        >
          <Heart className={cn("h-4 w-4", post.likedByViewer && "fill-cream")} strokeWidth={2.1} />
          {post.likes}
        </button>

        <button
          type="button"
          onClick={() => (guard() ? onReact(post.id, "save") : undefined)}
          aria-pressed={post.savedByViewer}
          className={cn(
            "press-pop inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-ink px-3.5 text-[13px] font-extrabold shadow-pop-sm",
            post.savedByViewer ? "bg-lime text-ink" : "bg-paper text-ink hover:bg-butter",
          )}
        >
          <Bookmark className={cn("h-4 w-4", post.savedByViewer && "fill-ink")} strokeWidth={2.1} />
          {post.saves}
        </button>

        <button
          type="button"
          onClick={() => setShowReplies((v) => !v)}
          aria-expanded={showReplies}
          className="press-pop inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3.5 text-[13px] font-extrabold text-ink shadow-pop-sm hover:bg-butter"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2.1} />
          {post.replyCount} رد
        </button>

        {post.videoId ? (
          <a
            href={youtubeWatchUrl(post.videoId)}
            target="_blank"
            rel="noreferrer noopener"
            className="press-pop ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3.5 text-[13px] font-extrabold text-ink shadow-pop-sm hover:bg-butter"
          >
            <SocialIcon id="youtube" size={16} />
            يوتيوب
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.2} />
          </a>
        ) : null}

        {isOwner && !isLesson ? (
          <button
            type="button"
            onClick={() => onToggleStatus(post.id, solved ? "open" : "solved")}
            className="press-pop inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-3.5 text-[13px] font-extrabold text-lime shadow-pop-sm"
          >
            <CircleCheck className="h-4 w-4" strokeWidth={2.3} />
            {solved ? "ارجعه مفتوح" : "علّمه كمحلول"}
          </button>
        ) : null}
      </div>

      {/* الردود */}
      {showReplies ? (
        <div className="flex flex-col gap-3 rounded-btn border-2 border-ink/15 bg-cream p-3">
          {post.replies.length === 0 ? (
            <p className="text-[13px] font-bold text-ink/60">
              لسه مفيش ردود.. كون أول واحد يساعد {isLesson ? "ويشكر صاحب الشرح" : "زميلك"}.
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {post.replies.map((reply) => (
                <li
                  key={reply.id}
                  className={cn(
                    "rounded-btn border-2 p-3",
                    reply.isAccepted ? "border-ink bg-lime" : "border-ink/15 bg-paper",
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar author={reply.author} size={30} />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-extrabold text-ink">{reply.author.name}</p>
                      <p className="text-[11px] font-bold text-ink/62">{timeAgoAr(reply.createdAt)}</p>
                    </div>
                    {reply.isAccepted ? (
                      <span className="mr-auto inline-flex items-center gap-1 rounded-full border-2 border-ink bg-ink px-2.5 py-0.5 text-[11px] font-extrabold text-lime">
                        <CircleCheck className="h-3.5 w-3.5" strokeWidth={2.4} />
                        إجابة مفيدة
                      </span>
                    ) : isOwner && !isLesson ? (
                      <button
                        type="button"
                        onClick={() => onAccept(reply.id)}
                        className="mr-auto rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-[11px] font-extrabold text-ink hover:bg-butter"
                      >
                        وسم كإجابة مفيدة
                      </button>
                    ) : null}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-[13.5px] leading-[1.9] text-ink/85">
                    {reply.body}
                  </p>
                  {reply.videoId ? (
                    <a
                      href={youtubeWatchUrl(reply.videoId)}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-vermilion px-3 py-1 text-[12px] font-extrabold text-ink"
                    >
                      <SocialIcon id="youtube" size={14} />
                      فيديو مرفق بالرد
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col gap-2 border-t-2 border-dashed border-ink/20 pt-3">
            <textarea
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value.slice(0, 600))}
              rows={2}
              placeholder={isLesson ? "اكتب شكر أو سؤال على الشرح…" : "اكتب إجابة أو شرح يساعد زميلك…"}
              className="w-full resize-y rounded-btn border-2 border-ink bg-paper p-3 text-[16px] font-medium leading-relaxed text-ink outline-none sm:text-[13.5px] placeholder:text-ink/62"
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={replyUrl}
                onChange={(e) => setReplyUrl(e.target.value.slice(0, 200))}
                placeholder="رابط يوتيوب اختياري للرد"
                dir="ltr"
                className="min-h-[42px] flex-1 rounded-btn border-2 border-ink bg-paper px-3 text-[16px] font-medium text-ink outline-none sm:text-[13px] placeholder:text-ink/62"
              />
              <button
                type="button"
                onClick={submitReply}
                disabled={busy || replyBody.trim().length < 3}
                className="press-pop inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border-[3px] border-ink bg-cobalt px-5 text-[13.5px] font-extrabold text-cream shadow-pop-sm disabled:opacity-55 disabled:shadow-none"
              >
                <Send className="h-4 w-4" strokeWidth={2.3} />
                {busy ? "بيبعت…" : "ابعت الرد"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}

export default PostCard;
