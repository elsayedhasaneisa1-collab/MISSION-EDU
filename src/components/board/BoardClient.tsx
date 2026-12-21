"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CircleCheck,
  CircleHelp,
  Filter,
  GraduationCap,
  LogOut,
  Plus,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PostCard } from "@/components/board/PostCard";
import { AuthForm } from "@/components/auth/AuthForm";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { ChoiceCards, PopSelect } from "@/components/ui/PopSelect";
import { useToast } from "@/components/ui/ToastProvider";
import { BrandMark } from "@/components/brand/BrandMark";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PlayerCard } from "@/components/gamification/PlayerCard";
import { Leaderboard } from "@/components/gamification/Leaderboard";
import { GRADE_ITEMS } from "@/lib/registration";
import { siteConfig } from "@/lib/site-config";
import { cn, parseYouTubeId } from "@/lib/utils";
import {
  GRADES,
  SUBJECTS,
  TONES,
  TONE_CLASS,
  type BoardStats,
  type FeedAuthor,
  type FeedPost,
  type SubjectCount,
  type TopStudent,
} from "@/lib/board-types";

type Filters = { kind: "all" | "lesson" | "request"; subject: string; grade: string; q: string };
type ModalKind = "auth" | "publish" | null;

async function api<T>(url: string, body?: unknown): Promise<{ ok: boolean; data?: T; error?: string }> {
  try {
    const res = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json()) as T & { error?: string };
    if (!res.ok) return { ok: false, error: json?.error ?? "حصلت مشكلة، حاول تاني" };
    return { ok: true, data: json };
  } catch {
    return { ok: false, error: "الاتصال بالمنصة مقطوع.. جرّب تاني" };
  }
}

/* ==================== Modal ==================== */
function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/70 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            className="pb-safe relative max-h-[92dvh] w-full max-w-[560px] overflow-y-auto rounded-t-[28px] border-[3px] border-b-0 border-ink bg-cream p-5 pt-3 shadow-pop-lg outline-none sm:max-h-[88dvh] sm:rounded-hero sm:border-b-[3px] sm:p-7"
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 60 }}
            transition={{ type: "spring", stiffness: 210, damping: 22 }}
          >
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-ink/25 sm:hidden" aria-hidden="true" />
            <div className="sticky top-0 z-10 -mx-5 mb-4 flex items-start justify-between gap-3 bg-cream px-5 pb-2 sm:static sm:mx-0 sm:px-0">
              <h2 className="font-lalezar text-[24px] leading-tight text-ink">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                className="press-pop grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper text-ink shadow-pop-sm hover:bg-vermilion hover:text-ink"
              >
                <X className="h-4.5 w-4.5" strokeWidth={2.4} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ==================== Publish form ==================== */
function PublishForm({
  defaultKind,
  onDone,
  onClose,
}: {
  defaultKind: "lesson" | "request";
  onDone: (post: FeedPost, msg: string, currentPoints?: number | null) => void;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<"lesson" | "request">(defaultKind);
  const [form, setForm] = useState({
    title: "",
    subject: SUBJECTS[0],
    grade: GRADES[2],
    youtubeUrl: "",
    body: "",
    tags: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await api<{ post: FeedPost; awardedPoints?: number; currentPoints?: number | null }>("/api/posts", {
      kind,
      ...form,
      tags: form.tags
        .split(/[،,]+/)
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setBusy(false);
    if (!res.ok || !res.data) {
      setError(res.error ?? "حصلت مشكلة");
      return;
    }
    const raw = res.data.post;
    const pts = res.data.awardedPoints ?? 0;
    onDone(
      {
        ...raw,
        author: {
          id: "",
          name: "",
          handle: "",
          grade: raw.grade ?? "",
          city: null,
          tone: "cobalt",
          points: 0,
          badges: [],
        },
        likes: 0,
        saves: 0,
        replyCount: 0,
        likedByViewer: false,
        savedByViewer: false,
        replies: [],
      },
      kind === "lesson"
        ? `تمام! شرحك اتنشر على اللوحة${pts > 0 ? ` (+${pts} نقطة)` : ""}`
        : `طلبك اتنشر.. الزمايل هيشوفوه دلوقتي${pts > 0 ? ` (+${pts} نقطة)` : ""}`,
      res.data.currentPoints,
    );
    onClose();
  };

  const field =
    "min-h-[46px] w-full rounded-btn border-2 border-ink bg-paper px-3.5 text-[14px] font-semibold text-ink outline-none placeholder:text-ink/62 focus:border-cobalt";

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex gap-2 rounded-full border-2 border-ink bg-paper p-1.5">
        <button
          type="button"
          onClick={() => setKind("lesson")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-[13.5px] font-extrabold transition-colors",
            kind === "lesson" ? "bg-cobalt text-cream" : "text-ink/70 hover:bg-butter",
          )}
        >
          <Video className="h-4 w-4" strokeWidth={2.2} />
          أنشر شرح فيديو
        </button>
        <button
          type="button"
          onClick={() => setKind("request")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-[13.5px] font-extrabold transition-colors",
            kind === "request" ? "bg-vermilion text-ink" : "text-ink/70 hover:bg-butter",
          )}
        >
          <CircleHelp className="h-4 w-4" strokeWidth={2.2} />
          أطلب مساعدة
        </button>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[12.5px] font-extrabold text-ink/75">
          {kind === "lesson" ? "عنوان الشرح" : "عنوان الطلب"}
        </span>
        <input
          className={field}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder={kind === "lesson" ? "شرح قاعدة كذا + حل مسائل" : "مش فاهم درس كذا، حد يشرحلي؟"}
          required
          minLength={6}
          maxLength={140}
        />
      </label>

      <PopSelect
        label="المادة"
        sheetTitle="اختار المادة الدراسية"
        value={form.subject}
        onChange={(subject) => setForm({ ...form, subject })}
        searchable
        searchPlaceholder="ابحث عن المادة (مثال: فيزياء، رياضة…)"
        icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
        options={SUBJECTS.map((s) => ({ value: s, label: s }))}
      />

      <ChoiceCards
        label="الصف الدراسي"
        value={form.grade}
        onChange={(grade) => setForm({ ...form, grade })}
        columns={3}
        options={GRADE_ITEMS.map((g) => ({ value: g.value, label: g.label, badge: g.badge }))}
      />

      {kind === "lesson" ? (
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-extrabold text-ink/75">رابط فيديو يوتيوب</span>
            <input
              className={field}
              dir="ltr"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              required
            />
          </label>
          {(() => {
            const vid = parseYouTubeId(form.youtubeUrl);
            if (!form.youtubeUrl.trim()) {
              return (
                <span className="text-[11.5px] font-semibold text-ink/62">
                  بنحوّل الرابط لمشغّل محمي جوه المنصة تلقائياً (ومفيش رابط يوتيوب ظاهر للضيوف).
                </span>
              );
            }
            if (!vid) {
              return (
                <span className="rounded-btn border-2 border-ink bg-tangerine px-3 py-1.5 text-[12px] font-extrabold text-ink">
                  الرابط ده مش متعرّف كرابط يوتيوب — انسخ الرابط كامل من يوتيوب.
                </span>
              );
            }
            return (
              <div className="flex items-center gap-3 rounded-btn border-2 border-ink bg-lime/40 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`}
                  alt=""
                  width={84}
                  height={48}
                  referrerPolicy="no-referrer"
                  className="h-12 w-21 shrink-0 rounded-[10px] border-2 border-ink object-cover"
                />
                <span className="min-w-0 flex-1 text-[12px] font-extrabold text-ink">
                  <span className="inline-flex items-center gap-1 text-cobalt">
                    <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    رابط يوتيوب جاهز للتشغيل المحمي
                  </span>
                  <span className="mt-0.5 block text-[11px] font-bold text-ink/70">هيشتغل داخل البطاقة للطلاب المسجلين بس</span>
                </span>
              </div>
            );
          })()}
        </div>
      ) : null}

      <label className="flex flex-col gap-1.5">
        <span className="flex items-center justify-between text-[12.5px] font-extrabold text-ink/75">
          <span>{kind === "lesson" ? "تفاصيل الشرح وأهم النقاط" : "اكتب تفاصيل طلبك بالظبط"}</span>
          <span className="text-[11px] font-bold text-ink/55">{form.body.trim().length} / 1800</span>
        </span>
        <textarea
          className={cn(field, "min-h-[120px] resize-y py-3 leading-relaxed")}
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value.slice(0, 1800) })}
          placeholder={
            kind === "lesson"
              ? "ملخص الشرح، أهم ٥ نقاط، الصفحة في الكتاب، ومستوى الصعوبة…"
              : "الجزء اللي واقف قدامك، وإيه اللي جربته لحد دلوقتي…"
          }
          required
          minLength={kind === "lesson" ? 20 : 15}
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <label className="flex flex-col gap-1.5">
          <span className="text-[12.5px] font-extrabold text-ink/75">وسوم (افصل بفاصلة)</span>
          <input
            className={field}
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="مسائل، ملخص، مراجعة"
          />
        </label>
        {form.tags.trim() ? (
          <div className="flex flex-wrap gap-1.5">
            {form.tags
              .split(/[،,]+/)
              .map((t) => t.trim())
              .filter(Boolean)
              .slice(0, 6)
              .map((tag) => (
                <span key={tag} className="rounded-full border-2 border-ink bg-lime px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                  #{tag}
                </span>
              ))}
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between rounded-btn border-2 border-ink/20 bg-butter px-3.5 py-2.5 text-[12px] font-extrabold text-ink">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-cobalt" aria-hidden="true" />
          مكافأة النشر:
        </span>
        <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-0.5 text-[11.5px]">
          {kind === "lesson" ? "+25 نقطة للشرح" : "+10 نقاط للطلب"}
        </span>
      </div>

      {error ? (
        <p role="alert" className="rounded-btn border-2 border-ink bg-vermilion px-3.5 py-2.5 text-[13px] font-extrabold text-ink">
          {error}
        </p>
      ) : null}

      <Button type="submit" variant={kind === "lesson" ? "primary" : "vermilion"} size="lg" disabled={busy} className="w-full">
        {busy ? "بينشر…" : kind === "lesson" ? "انشر الشرح على اللوحة" : "انشر طلب المساعدة"}
      </Button>
    </form>
  );
}

/* ==================== Board ==================== */
export function BoardClient({
  initialItems,
  initialStats,
  initialSubjects,
  initialTop,
  me: initialMe,
  initialFilters,
  autoJoin = false,
  autoPublish = false,
}: {
  initialItems: FeedPost[];
  initialStats: BoardStats;
  initialSubjects: SubjectCount[];
  initialTop: TopStudent[];
  me: FeedAuthor | null;
  initialFilters: Filters;
  autoJoin?: boolean;
  autoPublish?: boolean;
}) {
  const [items, setItems] = useState<FeedPost[]>(initialItems);
  const [stats, setStats] = useState<BoardStats>(initialStats);
  const [subjects, setSubjects] = useState<SubjectCount[]>(initialSubjects);
  const [top, setTop] = useState<TopStudent[]>(initialTop);
  const [me, setMe] = useState<FeedAuthor | null>(initialMe);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [query, setQuery] = useState(initialFilters.q);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState<ModalKind>(
    (autoJoin || autoPublish) && !initialMe ? "auth" : autoPublish ? "publish" : null,
  );
  const [publishKind, setPublishKind] = useState<"lesson" | "request">("lesson");
  const toaster = useToast();
  const { confirm } = useConfirm();
  const setToast = (t: { msg: string; tone: "lime" | "vermilion" }) =>
    toaster.notify({ type: t.tone === "lime" ? "success" : "error", message: t.msg });
  const reduce = useReducedMotion();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const filtersRef = useRef<Filters>(initialFilters);


  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

  const loadFeed = useCallback(async (next: Filters) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (next.kind !== "all") params.set("kind", next.kind);
    if (next.subject && next.subject !== "الكل") params.set("subject", next.subject);
    if (next.grade && next.grade !== "الكل") params.set("grade", next.grade);
    if (next.q.trim().length > 1) params.set("q", next.q.trim());
    const res = await api<{
      items: FeedPost[];
      stats: BoardStats;
      subjects: SubjectCount[];
      top: TopStudent[];
    }>(`/api/posts?${params.toString()}`);
    if (res.ok && res.data) {
      setItems(res.data.items);
      setStats(res.data.stats);
      setSubjects(res.data.subjects);
      setTop(res.data.top);
    } else {
      toaster.notify({ type: "error", message: res.error ?? "مقدرناش نجيب المنشورات" });
    }
    setLoading(false);
  }, [toaster]);

  const applyFilters = useCallback(
    (patch: Partial<Filters>) => {
      const next = { ...filtersRef.current, ...patch };
      filtersRef.current = next;
      setFilters(next);
      void loadFeed(next);
    },
    [loadFeed],
  );

  const onQueryChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => applyFilters({ q: value }), 380);
  };

  const notify = (msg: string, tone: "lime" | "vermilion" = "lime") => setToast({ msg, tone });

  const requireAuth = useCallback(() => {
    setModal("auth");
    toaster.notify({ type: "warning", message: "اعمل حساب أو سجّل دخول الأول عشان تتفاعل" });
  }, [toaster]);

  const patchPost = (id: string, patch: Partial<FeedPost>) =>
    setItems((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const onReact = async (postId: string, kind: "like" | "save") => {
    if (!me) return requireAuth();
    const post = items.find((p) => p.id === postId);
    if (!post) return;
    // تحديث فوري قبل الرد
    patchPost(
      postId,
      kind === "like"
        ? { likedByViewer: !post.likedByViewer, likes: post.likes + (post.likedByViewer ? -1 : 1) }
        : { savedByViewer: !post.savedByViewer, saves: post.saves + (post.savedByViewer ? -1 : 1) },
    );
    const res = await api<{ likes: number; saves: number; active: boolean }>("/api/reactions", {
      postId,
      kind,
    });
    if (res.ok && res.data) {
      patchPost(postId, { likes: res.data.likes, saves: res.data.saves });
      if (kind === "like" && res.data.active) notify("تم الإعجاب.. شكراً على التفاعل");
    } else {
      patchPost(postId, {
        likedByViewer: post.likedByViewer,
        savedByViewer: post.savedByViewer,
        likes: post.likes,
        saves: post.saves,
      });
      if (res.error) notify(res.error, "vermilion");
    }
  };

  const onReply = async (postId: string, body: string, youtubeUrl?: string) => {
    if (!me) {
      requireAuth();
      return false;
    }
    const res = await api<{
      reply: FeedPost["replies"][number];
      awardedPoints?: number;
      currentPoints?: number | null;
    }>("/api/replies", {
      postId,
      body,
      youtubeUrl,
    });
    if (!res.ok || !res.data) {
      notify(res.error ?? "مقدرناش نبعت الرد", "vermilion");
      return false;
    }
    const newReply = res.data.reply;
    const pts = res.data.awardedPoints ?? 0;
    const nextPoints = res.data.currentPoints;
    setItems((list) =>
      list.map((p) =>
        p.id === postId ? { ...p, replies: [newReply, ...p.replies], replyCount: p.replyCount + 1 } : p,
      ),
    );
    if (typeof nextPoints === "number") {
      setMe((prev) => (prev ? { ...prev, points: nextPoints } : prev));
    }
    notify(pts > 0 ? `ردك اتبعت.. +${pts} نقاط ليك` : "ردك اتبعت بنجاح");
    return true;
  };

  const onAccept = async (replyId: string) => {
    const target = items.find((p) => p.replies.some((r) => r.id === replyId));
    if (!target) return false;
    const reply = target.replies.find((r) => r.id === replyId);
    const approved = await confirm({
      title: "وسم الرد كإجابة مفيدة؟",
      description: `هل رد ${reply?.author.name ?? "زميلك"} حل المشكلة فعلاً؟`,
      confirmLabel: "أيوه، إجابة مفيدة",
      cancelLabel: "تراجع",
      tone: "lime",
      icon: "check",
      details: ["صاحب الرد هيكسب نقاط إجابة مفيدة", "الطلب هيتعلّم إنه «اتحل» على اللوحة"],
    });
    if (!approved) return false;

    const res = await api<{ ok: boolean }>("/api/replies", { action: "accept", replyId });
    if (!res.ok) {
      notify(res.error ?? "مقدرناش نوسم الرد", "vermilion");
      return false;
    }
    patchPost(target.id, {
      status: "solved",
      replies: target.replies.map((r) => ({ ...r, isAccepted: r.id === replyId })),
    });
    notify("اتوسمت كإجابة مفيدة والطلب اتقفل");
    return true;
  };

  const onToggleStatus = async (postId: string, status: "open" | "solved") => {
    const approved = await confirm({
      title: status === "solved" ? "قفل الطلب كمحلول؟" : "إعادة فتح الطلب؟",
      description:
        status === "solved"
          ? "الطلب هيظهر للطلاب بشارة «اتحل» عشان يعرفوا إنك وصلت للإجابة."
          : "الطلب هيرجع مفتوح تاني عشان زمايلك يقدروا يبعتوا شروحات وردود زيادة.",
      confirmLabel: status === "solved" ? "علّمه محلول" : "افتحه تاني",
      cancelLabel: "إلغاء",
      tone: status === "solved" ? "lime" : "primary",
      icon: "check",
    });
    if (!approved) return false;

    const res = await api<{ status: string }>("/api/reactions", {
      postId,
      action: "status",
      status,
    });
    if (!res.ok) {
      notify(res.error ?? "حصلت مشكلة", "vermilion");
      return false;
    }
    patchPost(postId, { status });
    notify(status === "solved" ? "تمام، اتقفل الطلب" : "رجّعنا الطلب مفتوح تاني");
    return true;
  };

  const logout = async () => {
    const approved = await confirm({
      title: "عايز تسجّل خروج؟",
      description: me
        ? `هتخرج من حساب @${me.handle}. نقاطك واستريكك محفوظين، وتقدر تدخل تاني في أي وقت برقم موبايلك وكلمة المرور.`
        : "هتخرج من جلستك الحالية على الجهاز ده.",
      confirmLabel: "سجّل خروج",
      cancelLabel: "خليك موجود",
      tone: "danger",
      icon: "logout",
    });
    if (!approved) return;

    await api("/api/auth", { action: "logout" });
    setMe(null);
    void loadFeed(filtersRef.current);
    toaster.notify({ type: "info", title: "مع السلامة!", message: "اتسجلت خروج بأمان.. مستنيينك ترجع." });
  };

  const openPublish = (kind: "lesson" | "request") => {
    if (!me) return requireAuth();
    setPublishKind(kind);
    setModal("publish");
  };

  const statChips = useMemo(
    () => [
      { label: "طالب", value: stats.students, tone: "bg-cobalt text-cream" },
      { label: "شرح", value: stats.lessons, tone: "bg-lime text-ink" },
      { label: "طلب مساعدة", value: stats.requests, tone: "bg-vermilion text-ink" },
      { label: "طلب اتحل", value: stats.solved, tone: "bg-tangerine text-ink" },
      { label: "رد", value: stats.replies, tone: "bg-ink text-lime" },
      { label: "تفاعل", value: stats.reactions, tone: "bg-paper text-ink" },
    ],
    [stats],
  );

  return (
    <div className="relative min-h-screen overflow-x-clip bg-cream">
      {/* خلفية */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px]" aria-hidden="true">
        <div className="dot-pattern absolute inset-0 text-ink opacity-[0.06]" />
        <div className="blob-cobalt absolute -right-16 top-0 h-64 w-64" />
        <div className="blob-lime absolute -left-10 top-24 h-64 w-64" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-12">
        {/* رأس اللوحة */}
        <div className="rounded-hero border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="tilt-a inline-flex items-center gap-2 rounded-full border-2 border-ink bg-lime px-3.5 py-1 text-[12px] font-extrabold text-ink shadow-pop-sm">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={2.4} />
                لوحة حية · بتتحدث دلوقتي
              </span>
              <h1 className="mt-3 font-lalezar text-[clamp(2rem,6vw,3.2rem)] leading-tight text-ink">
                {siteConfig.board.heading}
              </h1>
              <p className="mt-2 max-w-xl text-[14.5px] leading-[1.95] text-ink/75">
                {siteConfig.board.body}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2 lg:flex lg:flex-col xl:flex-row">
              <Button
                onClick={() => openPublish("lesson")}
                variant="primary"
                size="md"
                icon={<Plus className="h-4.5 w-4.5" strokeWidth={2.6} />}
                iconPosition="start"
              >
                أنشر شرح فيديو
              </Button>
              <Button
                onClick={() => openPublish("request")}
                variant="vermilion"
                size="md"
                icon={<CircleHelp className="h-4.5 w-4.5" strokeWidth={2.4} />}
                iconPosition="start"
              >
                أطلب مساعدة
              </Button>
            </div>
          </div>

          {/* الأرقام */}
          <dl className="mt-6 grid grid-cols-2 gap-2.5 border-t-2 border-dashed border-ink/20 pt-5 sm:grid-cols-3 lg:grid-cols-6">
            {statChips.map((chip) => (
              <div
                key={chip.label}
                className={cn(
                  "rounded-btn border-2 border-ink px-3 py-2 text-center shadow-pop-sm",
                  chip.tone,
                )}
              >
                <dd className="font-lalezar text-[22px] leading-none">
                  {chip.value.toLocaleString("en-US")}
                </dd>
                <dt className="mt-1 text-[11.5px] font-extrabold opacity-85">{chip.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-7 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* العمود الرئيسي */}
          <div className="min-w-0">
            {/* أدوات الفلترة */}
            <div className="z-30 rounded-card border-[3px] border-ink bg-butter p-3 shadow-pop sm:p-3.5 lg:sticky lg:top-[84px]">
              <div className="flex flex-col gap-3">
                <label className="relative block">
                  <span className="sr-only">ابحث في اللوحة</span>
                  <Search
                    className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/62"
                    strokeWidth={2.1}
                    aria-hidden="true"
                  />
                  <input
                    value={query}
                    onChange={(e) => onQueryChange(e.target.value)}
                    placeholder="دوّر على درس أو شرح أو كلمة مفتاحية…"
                    className="min-h-[46px] w-full rounded-btn border-2 border-ink bg-paper pr-11 pl-3.5 text-[16px] font-semibold sm:text-[14px] text-ink outline-none placeholder:text-ink/62 focus:border-cobalt"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-ink/60">
                    <Filter className="h-4 w-4" strokeWidth={2.2} />
                    نوع المنشور:
                  </span>
                  {(
                    [
                      { id: "all", label: "الكل" },
                      { id: "lesson", label: "شروحات" },
                      { id: "request", label: "طلبات مساعدة" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => applyFilters({ kind: opt.id })}
                      aria-pressed={filters.kind === opt.id}
                      className={cn(
                        "press-pop min-h-[38px] rounded-full border-2 border-ink px-3.5 text-[12.5px] font-extrabold shadow-pop-sm",
                        filters.kind === opt.id ? "bg-ink text-lime" : "bg-paper text-ink hover:bg-cream",
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                  {loading ? (
                    <span className="mr-auto inline-flex items-center gap-2 text-[12px] font-extrabold text-cobalt">
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-cobalt border-t-transparent" />
                      بيحمّل…
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فلترة حسب الصف الدراسي">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-ink/60">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    الصف:
                  </span>
                  {["الكل", ...GRADES].map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => applyFilters({ grade })}
                      aria-pressed={filters.grade === grade}
                      className={cn(
                        "press-pop min-h-[36px] rounded-full border-2 px-3 text-[11.5px] font-extrabold shadow-pop-sm",
                        filters.grade === grade
                          ? "border-ink bg-lime text-ink"
                          : "border-ink/25 bg-paper text-ink/75 hover:border-ink",
                      )}
                    >
                      {grade}
                    </button>
                  ))}
                </div>

                <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                  {["الكل", ...SUBJECTS.slice(0, 10)].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => applyFilters({ subject: s })}
                      aria-pressed={filters.subject === s}
                      className={cn(
                        "shrink-0 rounded-full border-2 px-3 py-1.5 text-[12px] font-extrabold transition-colors",
                        filters.subject === s
                          ? "border-ink bg-cobalt text-cream"
                          : "border-ink/25 bg-paper text-ink/75 hover:border-ink",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* المنشورات */}
            {items.length === 0 ? (
              <div className="mt-6 rounded-card border-[3px] border-dashed border-ink/35 bg-paper p-10 text-center">
                <BrandMark size={56} tone="cream" className="mx-auto" />
                <p className="mt-4 font-lalezar text-[22px] text-ink">مفيش منشورات بالمواصفات دي</p>
                <p className="mt-2 text-[14px] font-semibold text-ink/65">
                  جرّب تغيّر الفلتر، أو كون إنت أول واحد ينشر في المادة دي.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <Button onClick={() => openPublish("lesson")} variant="primary" size="sm">
                    أنشر شرح
                  </Button>
                  <Button
                    onClick={() => {
                      setQuery("");
                      applyFilters({ kind: "all", subject: "الكل", grade: "الكل", q: "" });
                    }}
                    variant="paper"
                    size="sm"
                  >
                    امسح الفلاتر
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
                {items.map((post) => (
                  <motion.div
                    key={post.id}
                    initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: "easeOut" }}
                    className="h-full min-w-0"
                  >
                    <PostCard
                      post={post}
                      me={me}
                      onReact={onReact}
                      onReply={onReply}
                      onAccept={onAccept}
                      onToggleStatus={onToggleStatus}
                      onRequireAuth={requireAuth}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* السايدبار */}
          <aside className="min-w-0 flex flex-col gap-5 lg:sticky lg:top-[84px] lg:self-start">
            {me ? (
              <>
                <PlayerCard
                  name={me.name}
                  handle={me.handle}
                  grade={me.grade}
                  gender={me.gender ?? null}
                  governorate={me.governorate ?? me.city ?? null}
                  avatarKey={me.avatarKey ?? null}
                  points={me.points}
                  streakCount={me.streakCount ?? 0}
                />
                <div className="flex flex-wrap gap-2">
                  <Link href="/me" className="inline-flex min-h-[40px] items-center rounded-full border-2 border-ink bg-paper px-4 text-[12.5px] font-extrabold text-ink shadow-pop-sm hover:bg-butter">
                    ملفي ونقاطي
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="press-pop inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-4 text-[12.5px] font-extrabold text-lime shadow-pop-sm"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
                    خروج
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-card border-[3px] border-ink bg-lime p-4 shadow-pop">
                <p className="font-lalezar text-[21px] leading-tight text-ink">لسه مش مشترك؟</p>
                <p className="mt-2 text-[13.5px] font-semibold leading-relaxed text-ink/78">
                  اعمل حساب في أقل من دقيقة، وابدأ تكسب نقاط وتطلع مستويات.
                </p>
                <Button onClick={() => setModal("auth")} variant="ink" size="sm" className="mt-3.5 w-full">
                  اعمل حساب مجاناً
                </Button>
              </div>
            )}

            <Leaderboard rows={top} />

            {/* المواد النشطة */}
            <div className="rounded-card border-[3px] border-ink bg-butter p-4 shadow-pop">
              <h2 className="font-lalezar text-[20px] text-ink">مواد عليها حركة</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {subjects.slice(0, 10).map((s) => (
                  <li key={s.subject}>
                    <button
                      type="button"
                      onClick={() => applyFilters({ subject: s.subject })}
                      className="press-pop inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1 text-[12px] font-extrabold text-ink shadow-pop-sm hover:bg-cobalt hover:text-cream"
                    >
                      {s.subject}
                      <span className="font-lalezar text-[13px] opacity-70">
                        {s.total.toLocaleString("en-US")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <ButtonLink href="/game" variant="lime" size="sm" className="w-full">
              استراحة؟ العب سبرنت المذاكرة (أوفلاين)
            </ButtonLink>
            <Link
              href="/"
              className="text-center text-[12.5px] font-extrabold text-ink/60 underline decoration-ink/30 underline-offset-4 hover:text-cobalt"
            >
              العودة للصفحة الرئيسية
            </Link>
          </aside>
        </div>
      </div>

      {/* المودالات */}
      <Modal open={modal === "auth"} onClose={() => setModal(null)} title="حسابك على مِشِن إيدو">
        <AuthForm
          onDone={(student, msg) => {
            setMe(student);
            setModal(null);
            notify(msg);
            // إعادة تحميل المنشورات فوراً لفتح فيديوهات الشرح المحمية وتحديث الإعجابات
            void loadFeed(filtersRef.current);
          }}
        />
      </Modal>

      <Modal
        open={modal === "publish"}
        onClose={() => setModal(null)}
        title={publishKind === "lesson" ? "انشر شرح فيديو" : "اطلب مساعدة من الزمايل"}
      >
        <PublishForm
          defaultKind={publishKind}
          onClose={() => setModal(null)}
          onDone={(post, msg, currentPoints) => {
            const nextPts = typeof currentPoints === "number" ? currentPoints : (me?.points ?? 0);
            if (typeof currentPoints === "number") {
              setMe((prev) => (prev ? { ...prev, points: currentPoints } : prev));
            }
            setItems((list) =>
              me
                ? [
                    {
                      ...post,
                      author: {
                        id: me.id,
                        name: me.name,
                        handle: me.handle,
                        grade: me.grade,
                        city: me.city ?? me.governorate ?? null,
                        governorate: me.governorate ?? me.city ?? null,
                        gender: me.gender,
                        avatarKey: me.avatarKey,
                        tone: me.tone,
                        points: nextPts,
                        badges: me.badges,
                      },
                    },
                    ...list,
                  ]
                : list,
            );
            setStats((s) => ({
              ...s,
              lessons: s.lessons + (post.kind === "lesson" ? 1 : 0),
              requests: s.requests + (post.kind === "request" ? 1 : 0),
            }));
            notify(msg);
            void loadFeed(filtersRef.current);
          }}
        />
      </Modal>

    </div>
  );
}

export default BoardClient;
