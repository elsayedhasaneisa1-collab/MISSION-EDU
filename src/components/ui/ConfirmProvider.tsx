"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleCheck, LogOut, Shield, Trash2, TriangleAlert, X } from "lucide-react";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * ConfirmProvider — واجهة موحّدة لكل الإجراءات المهمة (تسجيل الخروج، الحذف، الإيقاف،
 * وسم إجابة مفيدة، تصفير الاستريك، تغيير كلمة المرور، حفظ إعدادات النقاط...).
 * بديل احترافي كامل عن window.confirm بظلال Neo-Bodega وBottom Sheet على الموبايل.
 */

export type ConfirmTone = "danger" | "warning" | "primary" | "lime";
export type ConfirmIconKind = "logout" | "delete" | "warning" | "shield" | "check";

export type ConfirmOptions = {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  icon?: ConfirmIconKind;
  details?: string[];
};

type Pending = {
  options: ConfirmOptions;
  resolve: (value: boolean) => void;
};

type ConfirmApi = {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
};

const ConfirmContext = createContext<ConfirmApi>({
  confirm: async () => false,
});

const HEADER_SKIN: Record<ConfirmTone, { badge: string; btn: ButtonVariant }> = {
  danger: { badge: "bg-vermilion text-ink", btn: "vermilion" },
  warning: { badge: "bg-tangerine text-ink", btn: "vermilion" },
  primary: { badge: "bg-cobalt text-cream", btn: "primary" },
  lime: { badge: "bg-lime text-ink", btn: "lime" },
};

function ActionGlyph({ kind }: { kind: ConfirmIconKind }) {
  switch (kind) {
    case "logout":
      return <LogOut className="h-6 w-6" aria-hidden="true" />;
    case "delete":
      return <Trash2 className="h-6 w-6" aria-hidden="true" />;
    case "shield":
      return <Shield className="h-6 w-6" aria-hidden="true" />;
    case "check":
      return <CircleCheck className="h-6 w-6" aria-hidden="true" />;
    default:
      return <TriangleAlert className="h-6 w-6" aria-hidden="true" />;
  }
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const reduce = useReducedMotion();
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  const close = useCallback((answer: boolean) => {
    setPending((current) => {
      if (current) current.resolve(answer);
      return null;
    });
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setPending((prev) => {
        if (prev) prev.resolve(false);
        return { options, resolve };
      });
    });
  }, []);

  useEffect(() => {
    if (!pending) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false);
    };
    document.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => confirmBtnRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [pending, close]);

  const api = useMemo(() => ({ confirm }), [confirm]);
  const tone = pending?.options.tone ?? "warning";
  const skin = HEADER_SKIN[tone];

  return (
    <ConfirmContext.Provider value={api}>
      {children}
      <AnimatePresence>
        {pending ? (
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-desc"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) close(false);
            }}
            className="fixed inset-0 z-[95] flex items-end justify-center bg-ink/70 sm:items-center sm:p-6"
          >
            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="pb-safe relative w-full max-w-[440px] rounded-t-[28px] border-[3px] border-b-0 border-ink bg-cream p-5 pt-3 shadow-pop-lg sm:rounded-hero sm:border-b-[3px] sm:p-6"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-ink/25 sm:hidden" aria-hidden="true" />

              <div className="flex items-start gap-3">
                <span className={cn("grid h-13 w-13 shrink-0 place-items-center rounded-[18px] border-[3px] border-ink shadow-pop-sm", skin.badge)}>
                  <ActionGlyph kind={pending.options.icon ?? (tone === "danger" ? "delete" : "warning")} />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <h2 id="confirm-dialog-title" className="font-lalezar text-[22px] leading-snug text-ink">
                    {pending.options.title}
                  </h2>
                  <p id="confirm-dialog-desc" className="mt-1.5 text-[14px] font-semibold leading-[1.85] text-ink/78">
                    {pending.options.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => close(false)}
                  aria-label="إغلاق"
                  className="press-pop grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper text-ink shadow-pop-sm"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {pending.options.details && pending.options.details.length > 0 ? (
                <ul className="mt-4 space-y-1.5 rounded-btn border-2 border-ink/15 bg-paper p-3 text-[12.5px] font-bold text-ink/75">
                  {pending.options.details.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rotate-45 bg-cobalt" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-5 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
                <Button type="button" variant="paper" size="md" onClick={() => close(false)} className="w-full">
                  {pending.options.cancelLabel ?? "إلغاء"}
                </Button>
                <button
                  ref={confirmBtnRef}
                  type="button"
                  onClick={() => close(true)}
                  className={cn(
                    "press-pop inline-flex min-h-[46px] w-full items-center justify-center rounded-full border-[3px] border-ink px-5 text-[15px] font-extrabold shadow-pop",
                    skin.btn === "vermilion" && "bg-vermilion text-ink hover:bg-[#ff6a4f]",
                    skin.btn === "primary" && "bg-cobalt text-cream hover:bg-cobalt-dark",
                    skin.btn === "lime" && "bg-lime text-ink hover:bg-[#d6ff6a]",
                  )}
                >
                  {pending.options.confirmLabel ?? "تأكيد"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmApi {
  return useContext(ConfirmContext);
}
