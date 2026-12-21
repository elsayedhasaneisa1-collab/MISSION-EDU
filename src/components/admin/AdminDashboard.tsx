"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleHelp, Link2, LogOut, Medal, NotebookPen, RefreshCw, Shield, TrendingUp, User, Video } from "lucide-react";
import { LogoImage } from "@/components/brand/LogoImage";
import { AdminSocialManager } from "@/components/admin/AdminSocialManager";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { AdminPosts } from "@/components/admin/AdminPosts";
import { AdminSettings } from "@/components/admin/AdminSettings";
import { Button } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/ConfirmProvider";
import { useToast } from "@/components/ui/ToastProvider";
import type { AdminOverview } from "@/lib/admin-types";
import { REASON_LABELS } from "@/lib/gamification";
import { cn, timeAgoAr } from "@/lib/utils";

type Tab = "overview" | "users" | "posts" | "settings" | "socials" | "logs";
export type AdminAct = (body: Record<string, unknown>, confirmText?: string) => Promise<boolean>;

const TABS: { id: Tab; label: string; Icon: typeof TrendingUp }[] = [
  { id: "overview", label: "نظرة عامة", Icon: TrendingUp },
  { id: "users", label: "المستخدمين", Icon: User },
  { id: "posts", label: "المحتوى والردود", Icon: Video },
  { id: "settings", label: "النقاط والإعلان", Icon: Medal },
  { id: "socials", label: "السوشيال", Icon: Link2 },
  { id: "logs", label: "السجل", Icon: NotebookPen },
];

const ACTION_LABELS: Record<string, string> = {
  suspendUser: "إيقاف حساب",
  activateUser: "تفعيل حساب",
  setRole: "تغيير دور",
  adjustPoints: "تعديل نقاط",
  resetStreak: "تصفير استريك",
  setPassword: "تغيير كلمة مرور",
  updateUser: "تعديل بيانات حساب",
  deleteUser: "حذف حساب",
  hidePost: "إخفاء منشور",
  restorePost: "إظهار منشور",
  solvePost: "تعليم كمحلول",
  reopenPost: "إعادة فتح منشور",
  updatePost: "تعديل منشور",
  deletePost: "حذف منشور",
  deleteReply: "حذف رد",
  savePoints: "تحديث قيم النقاط",
  saveAnnouncement: "تحديث شريط الإعلان",
  upsertSocial: "حفظ رابط سوشيال",
  toggleSocial: "إظهار/إخفاء سوشيال",
  deleteSocial: "حذف رابط سوشيال",
};

export function AdminDashboard({ initial, owner }: { initial: AdminOverview; owner: { name: string; handle: string } }) {
  const toast = useToast();
  const { confirm } = useConfirm();
  const router = useRouter();
  const [data, setData] = useState<AdminOverview>(initial);
  const [tab, setTab] = useState<Tab>("overview");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (query: string) => {
      setRefreshing(true);
      try {
        const res = await fetch(`/api/admin?q=${encodeURIComponent(query)}`, { cache: "no-store" });
        if (res.status === 403 || res.status === 401) {
          router.refresh();
          return;
        }
        if (res.ok) {
          setData((await res.json()) as AdminOverview);
        } else {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          toast.notify({ type: "error", message: json.error ?? "مقدرناش نحدّث البيانات" });
        }
      } catch {
        toast.notify({ type: "error", message: "مقدرناش نحدّث البيانات" });
      } finally {
        setRefreshing(false);
      }
    },
    [router, toast],
  );

  const act: AdminAct = useCallback(
    async (body, confirmText) => {
      if (confirmText) {
        const actionName = String(body.action ?? "");
        const isDanger = actionName.startsWith("delete") || actionName === "suspendUser";
        const approved = await confirm({
          title: isDanger ? "تأكيد إجراء حساس" : "تأكيد الإجراء",
          description: confirmText,
          confirmLabel: isDanger ? "نعم، نفّذ الآن" : "تأكيد",
          cancelLabel: "تراجع",
          tone: isDanger ? "danger" : "warning",
          icon: isDanger ? "delete" : "shield",
        });
        if (!approved) return false;
      }
      setBusy(`${String(body.action)}:${String(body.id ?? "")}`);
      try {
        const res = await fetch("/api/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string; relogin?: boolean };
        if (!res.ok) {
          toast.notify({ type: "error", message: json.error ?? "مقدرناش ننفذ الإجراء" });
          return false;
        }
        if (json.relogin) {
          toast.notify({ type: "success", title: "تم تغيير كلمة المرور", message: "سجّل دخولك تاني بكلمة المرور الجديدة." });
          router.refresh();
          return true;
        }
        toast.notify({ type: "success", message: "تم تنفيذ الإجراء وتسجيله في السجل" });
        await load(q);
        return true;
      } catch {
        toast.notify({ type: "error", message: "الاتصال مقطوع، جرّب تاني" });
        return false;
      } finally {
        setBusy(null);
      }
    },
    [confirm, load, q, router, toast],
  );

  const logout = async () => {
    const approved = await confirm({
      title: "خروج من لوحة المالك؟",
      description: "هيتم إغلاق جلسة المالك على الجهاز ده بأمان.",
      confirmLabel: "خروج آمن",
      cancelLabel: "خليك في اللوحة",
      tone: "danger",
      icon: "logout",
    });
    if (!approved) return;

    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    toast.notify({ type: "info", message: "تم تسجيل خروج المالك بأمان" });
    router.refresh();
  };

  const stats = [
    { label: "حسابات", value: data.stats.students },
    { label: "منشورات", value: data.stats.posts },
    { label: "طلبات مساعدة", value: data.stats.requests },
    { label: "ردود", value: data.stats.replies },
    { label: "منشورات مخفية", value: data.stats.hidden },
  ];

  return (
    <main className="relative min-h-screen overflow-x-clip bg-cream pb-12">
      <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1240px] px-3 py-5 sm:px-6 sm:py-8">
        <header className="flex flex-col gap-4 rounded-hero border-[3px] border-ink bg-ink p-5 text-cream shadow-pop-lime sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] border-2 border-ink bg-cream">
              <LogoImage size={46} />
            </span>
            <div className="min-w-0">
              <h1 className="font-lalezar text-[25px] leading-tight text-cream">لوحة المالك</h1>
              <p className="truncate text-[12.5px] font-bold text-lime" dir="ltr">
                {owner.name} · @{owner.handle}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="lime"
              size="sm"
              disabled={refreshing}
              onClick={() => load(q)}
              icon={<RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />}
              iconPosition="start"
            >
              {refreshing ? "تحديث…" : "تحديث"}
            </Button>
            <Link
              href="/board"
              className="press-pop inline-flex min-h-[38px] items-center rounded-full border-[3px] border-ink bg-cobalt px-3.5 text-[13px] font-extrabold text-cream shadow-pop-sm"
            >
              لوحة الطلاب
            </Link>
            <Button type="button" variant="paper" size="sm" onClick={logout} icon={<LogOut className="h-4 w-4" />}>
              خروج آمن
            </Button>
          </div>
        </header>

        <nav className="no-scrollbar mt-5 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="أقسام لوحة المالك">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={cn(
                "press-pop inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border-2 border-ink px-4 text-[13px] font-extrabold shadow-pop-sm",
                tab === id ? "bg-lime text-ink" : "bg-paper text-ink hover:bg-butter",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-5">
          {tab === "overview" ? (
            <section className="space-y-5" aria-label="نظرة عامة">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {stats.map((stat) => (
                  <div key={stat.label} className="rounded-card border-2 border-ink bg-paper p-4 text-center shadow-pop-sm">
                    <p className="font-lalezar text-[30px] leading-none text-cobalt">{stat.value.toLocaleString("en-US")}</p>
                    <p className="mt-1.5 text-[12px] font-extrabold text-ink/75">{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop">
                  <h2 className="font-lalezar text-[18px] text-ink">آخر التحركات</h2>
                  <ul className="mt-3 space-y-2">
                    {data.logs.slice(0, 6).map((log) => (
                      <li key={log.id} className="text-[12.5px] font-bold text-ink/80">
                        <span className="text-ink">@{log.actorHandle ?? "؟"}</span> · {ACTION_LABELS[log.action] ?? log.action} ·{" "}
                        <span suppressHydrationWarning>{timeAgoAr(log.createdAt)}</span>
                      </li>
                    ))}
                    {data.logs.length === 0 ? <li className="text-[12.5px] font-bold text-ink/60">لسه مفيش تحركات.</li> : null}
                  </ul>
                </div>
                <div className="rounded-card border-[3px] border-ink bg-butter p-4 shadow-pop">
                  <h2 className="flex items-center gap-2 font-lalezar text-[18px] text-ink">
                    <Shield className="h-4.5 w-4.5" aria-hidden="true" />
                    صلاحيات المالك
                  </h2>
                  <p className="mt-2 text-[12.5px] font-bold leading-relaxed text-ink/80">
                    إنت تقدر تعدّل أي حساب (بيانات، نقاط، أفاتار، كلمة مرور، دور)، وتتحكم في كل المنشورات والردود، وتغيّر النقاط وتنشر إعلان وروابط السوشيال. كل إجراء بيتسجل في السجل.
                  </p>
                  <p className="mt-3 text-[11.5px] font-bold text-ink/65">
                    {Object.keys(REASON_LABELS).length.toLocaleString("en-US")} نوع حركة نقاط مسجّلة في النظام.
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {tab === "users" ? (
            <AdminUsers users={data.users} q={q} setQ={setQ} onSearch={() => load(q)} act={act} busy={busy} />
          ) : null}

          {tab === "posts" ? <AdminPosts posts={data.posts} replies={data.replies} act={act} busy={busy} /> : null}

          {tab === "settings" ? <AdminSettings points={data.points} announcement={data.announcement} act={act} busy={busy} /> : null}

          {tab === "socials" ? (
            <section aria-label="السوشيال">
              <AdminSocialManager initial={data.socials} onChanged={() => load(q)} />
            </section>
          ) : null}

          {tab === "logs" ? (
            <section className="rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop sm:p-6" aria-label="سجل الإدارة">
              <h2 className="flex items-center gap-2 font-lalezar text-[20px] text-ink">
                <NotebookPen className="h-5 w-5" aria-hidden="true" />
                سجل تحركات الإدارة
              </h2>
              <ul className="mt-4 divide-y-2 divide-dashed divide-ink/15">
                {data.logs.map((log) => (
                  <li key={log.id} className="py-2.5">
                    <p className="text-[13px] font-extrabold text-ink">
                      @{log.actorHandle ?? "؟"} · {ACTION_LABELS[log.action] ?? log.action}
                    </p>
                    <p className="text-[11.5px] font-bold text-ink/65" dir="ltr">
                      {log.targetType} · {log.targetId}
                    </p>
                    {log.details ? <p className="mt-0.5 break-words text-[12px] font-semibold text-ink/75">{log.details}</p> : null}
                    <p className="text-[11px] font-bold text-ink/55" suppressHydrationWarning>
                      {timeAgoAr(log.createdAt)}
                    </p>
                  </li>
                ))}
                {data.logs.length === 0 ? <li className="py-3 text-[13px] font-bold text-ink/65">لسه مفيش تحركات.</li> : null}
              </ul>
            </section>
          ) : null}
        </div>

        <p className="mt-8 flex items-center justify-center gap-2 text-center text-[11.5px] font-semibold text-ink/62">
          <CircleHelp className="h-4 w-4" aria-hidden="true" />
          كل الإجراءات بتتحقق من دور المالك على الخادم وبتتسجل.
        </p>
      </div>
    </main>
  );
}

export default AdminDashboard;
