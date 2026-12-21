"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleHelp, LogOut, Shield, User, Video, X } from "lucide-react";
import { LogoImage } from "@/components/brand/LogoImage";
import { AdminSocialManager } from "@/components/admin/AdminSocialManager";
import { Button } from "@/components/ui/Button";
import type { AdminOverview } from "@/lib/admin-types";
import { cn, timeAgoAr } from "@/lib/utils";

type Action = "suspendUser" | "activateUser" | "hidePost" | "restorePost" | "solvePost" | "reopenPost" | "deletePost";

export function AdminDashboard({
  initial,
  owner,
}: {
  initial: AdminOverview;
  owner: { name: string; handle: string };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAction = async (action: Action, id: string, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(`${action}:${id}`);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, id }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "مقدرناش ننفذ الإجراء");
        return;
      }
      setMessage("تم تنفيذ الإجراء بنجاح");
      router.refresh();
    } catch {
      setError("الاتصال مقطوع، جرّب تاني");
    } finally {
      setBusy(null);
    }
  };

  const logout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.refresh();
  };

  const stats = [
    { label: "حسابات", value: initial.stats.students, tone: "bg-cobalt text-cream" },
    { label: "منشورات", value: initial.stats.posts, tone: "bg-lime text-ink" },
    { label: "طلبات مساعدة", value: initial.stats.requests, tone: "bg-vermilion text-ink" },
    { label: "ردود", value: initial.stats.replies, tone: "bg-tangerine text-ink" },
    { label: "مخفي", value: initial.stats.hidden, tone: "bg-ink text-lime" },
  ];

  const actionButton = (action: Action, id: string, label: string, tone: "primary" | "lime" | "vermilion" | "paper" | "ink", confirmText?: string) => (
    <Button
      type="button"
      variant={tone}
      size="sm"
      disabled={busy === `${action}:${id}`}
      onClick={() => runAction(action, id, confirmText)}
      className="min-h-[38px] px-3 text-[11.5px]"
    >
      {busy === `${action}:${id}` ? "جارٍ…" : label}
    </Button>
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-cream pb-10">
      <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1240px] px-3 py-5 sm:px-6 sm:py-8">
        <header className="flex flex-col gap-4 rounded-hero border-[3px] border-ink bg-ink p-5 text-cream shadow-pop-lime sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] border-2 border-ink bg-cream">
              <LogoImage size={46} />
            </span>
            <div className="min-w-0">
              <h1 className="font-lalezar text-[25px] leading-tight text-cream">لوحة المالك</h1>
              <p className="truncate text-[12.5px] font-bold text-lime" dir="ltr">{owner.name} · @{owner.handle}</p>
            </div>
          </div>
          <Button type="button" variant="paper" size="sm" onClick={logout} icon={<LogOut className="h-4 w-4" />} className="self-start sm:self-auto">
            خروج آمن
          </Button>
        </header>

        {message ? <p role="status" className="mt-4 rounded-btn border-2 border-ink bg-lime px-4 py-3 text-[13px] font-extrabold text-ink">{message}</p> : null}
        {error ? <p role="alert" className="mt-4 rounded-btn border-2 border-ink bg-vermilion px-4 py-3 text-[13px] font-extrabold text-ink">{error}</p> : null}

        <AdminSocialManager initial={initial.socials} />

        <section aria-label="إحصاءات المنصة" className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((stat) => (
            <div key={stat.label} className={cn("rounded-card border-2 border-ink p-4 text-center shadow-pop-sm", stat.tone)}>
              <p className="font-lalezar text-[30px] leading-none">{stat.value.toLocaleString("en-US")}</p>
              <p className="mt-1.5 text-[12px] font-extrabold opacity-85">{stat.label}</p>
            </div>
          ))}
        </section>

        <section className="mt-7 rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-6" aria-labelledby="admin-users-title">
          <div className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] border-2 border-ink bg-cobalt text-cream"><User className="h-5 w-5" /></span>
            <div>
              <h2 id="admin-users-title" className="font-lalezar text-[22px] text-ink">إدارة الحسابات</h2>
              <p className="text-[12px] font-semibold text-ink/62">إيقاف حساب يمنع دخوله ويخفي تفاعله من الواجهة العامة.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {initial.users.map((user) => (
              <article key={user.id} className="min-w-0 rounded-btn border-2 border-ink/20 bg-cream p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-lalezar text-[17px] leading-tight text-ink">{user.name}</h3>
                    <p className="truncate text-[11.5px] font-bold text-ink/62" dir="ltr">@{user.handle}</p>
                  </div>
                  <span className={cn("rounded-full border-2 border-ink px-2.5 py-1 text-[10.5px] font-extrabold", user.status === "active" ? "bg-lime text-ink" : "bg-vermilion text-ink")}>
                    {user.status === "active" ? "نشط" : "موقوف"}
                  </span>
                </div>
                <p className="mt-2 break-words text-[11.5px] font-semibold leading-relaxed text-ink/70">
                  {user.governorate ?? "بدون محافظة"} · {user.gender === "male" ? "ذكر" : user.gender === "female" ? "أنثى" : "غير محدد"}
                  {user.phone ? ` · ${user.phone}` : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {user.role === "owner" ? (
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-ink px-3 py-1.5 text-[11px] font-extrabold text-lime"><Shield className="h-3.5 w-3.5" /> حساب المالك</span>
                  ) : user.status === "active" ? (
                    actionButton("suspendUser", user.id, "إيقاف الحساب", "vermilion", "متأكد إنك عايز توقف الحساب ده؟")
                  ) : (
                    actionButton("activateUser", user.id, "تفعيل الحساب", "lime")
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-7 rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-6" aria-labelledby="admin-posts-title">
          <div className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] border-2 border-ink bg-vermilion text-ink"><Video className="h-5 w-5" /></span>
            <div>
              <h2 id="admin-posts-title" className="font-lalezar text-[22px] text-ink">إجراءات المحتوى</h2>
              <p className="text-[12px] font-semibold text-ink/62">إخفاء المنشور يمنعه من الظهور في اللوحة العامة.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {initial.posts.map((post) => (
              <article key={post.id} className="min-w-0 rounded-btn border-2 border-ink/20 bg-cream p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-1 text-[10.5px] font-extrabold", post.kind === "lesson" ? "bg-cobalt text-cream" : "bg-vermilion text-ink")}>
                    {post.kind === "lesson" ? <Video className="h-3 w-3" /> : <CircleHelp className="h-3 w-3" />}
                    {post.kind === "lesson" ? "شرح" : "طلب"}
                  </span>
                  <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-1 text-[10.5px] font-extrabold text-ink">{post.subject}</span>
                  <span className="mr-auto text-[10.5px] font-bold text-ink/62">{timeAgoAr(post.createdAt)}</span>
                </div>
                <h3 className="mt-2 break-words font-lalezar text-[17px] leading-snug text-ink">{post.title}</h3>
                <p className="mt-1 text-[11.5px] font-bold text-ink/62">بواسطة @{post.authorHandle} · {post.status === "solved" ? "محلول" : "مفتوح"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.moderationStatus === "visible" ? actionButton("hidePost", post.id, "إخفاء", "vermilion") : actionButton("restorePost", post.id, "إظهار", "lime")}
                  {post.status === "open" ? actionButton("solvePost", post.id, "علّمه كمحلول", "paper") : actionButton("reopenPost", post.id, "إعادة فتح", "paper")}
                  {actionButton("deletePost", post.id, "حذف", "ink", "حذف المنشور نهائياً مع ردوده؟ لا يمكن التراجع.")}
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-6 flex items-center justify-center gap-2 text-center text-[11.5px] font-semibold text-ink/62">
          <Check className="h-4 w-4 text-cobalt" /> <X className="h-4 w-4 text-vermilion" /> كل الإجراءات محمية بتحقق من دور المالك في الخادم.
        </div>
      </div>
    </main>
  );
}

export default AdminDashboard;
