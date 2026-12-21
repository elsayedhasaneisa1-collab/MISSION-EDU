"use client";

import { useState } from "react";
import { Lock, Play, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * مشغّل فيديو محمي:
 * - الضيف لا يستلم أي videoId من السيرفر أصلاً، فلا يظهر الفيديو ولا رابطه.
 * - المسجّل فقط يقدر يشغّل الفيديو، وبعد الضغط يتحمل الـ iframe داخل الصفحة.
 * - لا يوجد أي رابط "افتح على يوتيوب"، ولا رابط watch مكشوف.
 * - الـ embed من youtube-nocookie مع origin المنصة، وCSP يسمح بالـ frame لهذا النطاق فقط،
 *   وصفحات المنصة نفسها لا تقدر تتعرض داخل iframe لموقع آخر (frame-ancestors 'none').
 */

const VIDEO_ID = /^[a-zA-Z0-9_-]{11}$/;

export function ProtectedYouTubePlayer({
  hasVideo,
  videoId,
  signedIn,
  title,
  compact = false,
  onRequireAuth,
}: {
  hasVideo: boolean;
  videoId: string | null;
  signedIn: boolean;
  title: string;
  compact?: boolean;
  onRequireAuth?: () => void;
}) {
  const [armed, setArmed] = useState(false);
  const [origin, setOrigin] = useState("");

  if (!hasVideo) return null;

  if (!signedIn) {
    return (
      <button
        type="button"
        onClick={onRequireAuth}
        className={cn(
          "flex w-full items-center gap-3 rounded-btn border-2 border-dashed border-ink/40 bg-butter text-right",
          compact ? "p-2.5" : "p-3.5",
        )}
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper">
          <Lock className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block font-lalezar text-[15px] text-ink">فيديو الشرح للطلاب المسجلين</span>
          <span className="block text-[12px] font-bold text-ink/70">سجّل دخولك عشان تشاهده داخل المنصة</span>
        </span>
      </button>
    );
  }

  if (!videoId || !VIDEO_ID.test(videoId)) {
    return (
      <p className="rounded-btn border-2 border-ink/20 bg-butter px-3 py-2 text-[12.5px] font-bold text-ink/70">
        الفيديو مش متاح حالياً.
      </p>
    );
  }

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => {
          setOrigin(window.location.origin);
          setArmed(true);
        }}
        aria-label={`شغّل الفيديو: ${title}`}
        className="group relative block w-full overflow-hidden rounded-btn border-2 border-ink bg-ink"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-video w-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
        />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-cream transition-transform group-hover:scale-105">
            <Play className="mr-[-2px] h-6 w-6 fill-vermilion text-vermilion" aria-hidden="true" />
          </span>
        </span>
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-lime px-2.5 py-1 text-[11px] font-extrabold text-ink">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          مشغّل داخل المنصة
        </span>
      </button>
    );
  }

  const src = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&origin=${encodeURIComponent(origin)}`;

  return (
    <div className="aspect-video w-full overflow-hidden rounded-btn border-2 border-ink bg-ink">
      <iframe
        title={title}
        src={src}
        className="h-full w-full"
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}

export default ProtectedYouTubePlayer;
