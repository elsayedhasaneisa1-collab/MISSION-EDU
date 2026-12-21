"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleHelp, LogOut, Medal, NotebookPen, Shield, TrendingUp, User, Video, Link2 } from "lucide-react";
import { LogoImage } from "@/components/brand/LogoImage";
import { AdminSocialManager } from "@/components/admin/AdminSocialManager";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { AdminPosts } from "@/components/admin/AdminPosts";
import { AdminSettings } from "@/components/admin/AdminSettings";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ActionDialog";
import { useToast } from "@/components/ui/ToastProvider";
import type { AdminOverview } from "@/lib/admin-types";
import { REASON_LABELS } from "@/lib/gamification";
import { cn, timeAgoAr } from "@/lib/utils";

type Tab = "overview" | "users" | "posts" | "settings" | "socials" | "logs";
export type AdminAct = (body: Record<string, unknown>, confirmText?: string) => Promise<boolean>;

const TABS: { id: Tab; label: string; Icon: typeof TrendingUp }[] = [
  { id: "overview", label: "نظرة عامة", Icon: TrendingUp },
  { id: "users", label: "المستخدمين", Icon: User },
  { id: "posts", label: "المحتوى", Icon: Video },
  { id: "settings", label: "النقاط والإعلان", Icon: Medal },
  { id: "socials", label: "السوشيال", Icon: Link2 },
  { id: "logs", label: "السجل", Icon: NotebookPen },
];

export function AdminDashboard({ initial, owner }: { initial: AdminOverview; owner: { name: string; handle: string } }) {
  const toast = useToast();
  const router = useRouter();
  const [data, setData] = useState<AdminOverview>(initial);
  const [tab, setTab] = useState<Tab>("overview");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async (query: string) => {
    try {
      const res = await fetch(`/api/admin?q=${encodeURIComponent(query)}`, { cache: "no-store" });
      if (res.ok) setData((await res.json()) as AdminOverview);
    } catch {
      toast.notify({ type: "error", message: "مقدرناش نحدّث البيانات" });
    }
  }, [toast]);

  const [confirmation, setConfirmation] = useState<{ body: Record<string, unknown>; message: string } | null>(null);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const confirmationResolver = useRef<((result: boolean) => void) | null>(null);

  const execute = useCallback(
    async (body: Record<string, unknown>) => {
      setBusy(`${String(body.action)}:${String(body.id ?? "")}`);
      try {
        const res = await fetch("/api/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) {
          toast.notify({ type: "error", message: json.error ?? "مقدرناش ننفذ الإجراء" });
          return false;
        }
        toast.notify({ type: "success", message: "تم التنفيذ" });
        await load(q);
        return true;
      } catch {
        toast.notify({ type: "error", message: "الاتصال مقطوع، جرّب تاني" });
        return false;
      } finally {
        setBusy(null);
      }
    },
    [load, q, toast],
  );

  const act: AdminAct = useCallback(
    (body, confirmText) => {
      if (!confirmText) return execute(body);
      return new Promise<boolean>((resolve) => {
        confirmationResolver.current = resolve;
        setConfirmation({ body, message: confirmText });
      });
    },
    [execute],
  );

  const resolveConfirmation = (accepted: boolean) => {
    const resolver = confirmationResolver.current;
    const pending = confirmation;
    if (!accepted || !pending) {
      confirmationResolver.current = null;
      setConfirmation(null);
      resolver?.(false);
      return;
    }
    void execute(pending.body).then((result) => {
      confirmationResolver.current = null;
      setConfirmation(null);
      resolver?.(result);
    });
  };

  const [logoutBusy, setLogoutBusy] = useState(false);

  const logout = async () => {
    setLogoutBusy(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      if (!response.ok) throw new Error("logout failed");
      setLogoutOpen(false);
      router.refresh();
    } catch {
      toast.notify({ type: "error", message: "مقدرناش نسجّل الخروج، جرّب تاني" });
    } finally {
      setLogoutBusy(false);
    }
  };

  const stats = [
    { label: "حسابات", value: data.stats.students },
    { label: "منشورات", value: data.stats.posts },
    { label: "طلبات مساعدة", value: data.stats.requests },
    { label: "ردود", value: data.stats.replies },
    { label: "منشورات مخفية", value: data.stats.hidden },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-cream pb-12">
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
          <Button type="button" variant="paper" size="sm" onClick={() => setLogoutOpen(true)} icon={<LogOut className="h-4 w-4" />} className="self-start sm:self-auto">
            خروج آمن
          </Button>
        </header>

        <nav className="mt-5 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="أقسام لوحة المالك">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={cn(
                "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border-2 border-ink px-4 text-[13px] font-extrabold shadow-pop-sm",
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
                        <span className="text-ink">@{log.actorHandle ?? "؟"}</span> · {log.action} · {timeAgoAr(log.createdAt)}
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
                    إنت تقدر تعدّل أي حساب (بيانات، نقاط، أفاتار، كلمة مرور، دور)، وتتحكم في كل المحتوى، وتغيّر النقاط وتنشر إعلان. كل إجراء بيتسجل في السجل.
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
              <AdminSocialManager initial={data.socials} />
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
                      @{log.actorHandle ?? "؟"} · {log.action}
                    </p>
                    <p className="text-[11.5px] font-bold text-ink/65" dir="ltr">
                      {log.targetType} · {log.targetId}
                    </p>
                    {log.details ? <p className="mt-0.5 break-words text-[12px] font-semibold text-ink/75">{log.details}</p> : null}
                    <p className="text-[11px] font-bold text-ink/55">{timeAgoAr(log.createdAt)}</p>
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

      <ConfirmDialog
        open={confirmation !== null}
        title="تأكيد الإجراء"
        message={confirmation?.message ?? ""}
        confirmLabel="نعم، نفّذ"
        tone="vermilion"
        busy={busy !== null}
        onCancel={() => resolveConfirmation(false)}
        onConfirm={() => resolveConfirmation(true)}
      />
      <ConfirmDialog
        open={logoutOpen}
        title="تسجيل خروج المالك"
        message="هتقفل جلسة الإدارة على الجهاز ده. متأكد إنك عايز تخرج؟"
        confirmLabel="خروج آمن"
        tone="ink"
        busy={logoutBusy}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={logout}
      />
    </main>
  );
}

export default AdminDashboard;
