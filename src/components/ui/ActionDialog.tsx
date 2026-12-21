"use client";

import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * نافذة إجراء موحّدة: Bottom Sheet على الموبايل وDialog في منتصف الشاشة على الكبير.
 * فيها حصر التركيز، إغلاق بـ Escape، وإرجاع التركيز للزر اللي فتحها.
 */
export function ActionDialog({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  size = "md",
  dismissible = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  dismissible?: boolean;
}) {
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.getPropertyValue("overflow");
    document.body.style.setProperty("overflow", "hidden");

    const timer = window.setTimeout(() => {
      const panel = panelRef.current;
      const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
      (first ?? panel)?.focus();
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && dismissible) {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      if (previousOverflow) document.body.style.setProperty("overflow", previousOverflow);
      else document.body.style.removeProperty("overflow");
      previouslyFocused?.focus();
    };
  }, [open, dismissible]);

  if (!mounted) return null;

  const width = size === "sm" ? "sm:max-w-[440px]" : size === "lg" ? "sm:max-w-[760px]" : "sm:max-w-[580px]";

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onMouseDown={(event) => {
            if (dismissible && event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            className={cn(
              "pb-safe relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] border-[3px] border-b-0 border-ink bg-cream shadow-pop-lg outline-none sm:max-h-[88dvh] sm:rounded-hero sm:border-b-[3px]",
              width,
            )}
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 48, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
          >
            <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-ink/25 sm:hidden" aria-hidden="true" />
            <header className="flex shrink-0 items-start gap-3 border-b-2 border-dashed border-ink/15 px-5 py-4 sm:px-6">
              {icon ? (
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[15px] border-2 border-ink bg-lime text-ink shadow-pop-sm">
                  {icon}
                </span>
              ) : null}
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="font-lalezar text-[23px] leading-tight text-ink">
                  {title}
                </h2>
                {description ? (
                  <p id={descriptionId} className="mt-1 text-[12.5px] font-semibold leading-relaxed text-ink/65">
                    {description}
                  </p>
                ) : null}
              </div>
              {dismissible ? (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق النافذة"
                  className="press-pop grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper text-ink shadow-pop-sm hover:bg-vermilion"
                >
                  <X className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                </button>
              ) : null}
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{children}</div>
            {footer ? (
              <footer className="shrink-0 border-t-2 border-dashed border-ink/15 bg-butter/70 px-5 py-4 sm:px-6">{footer}</footer>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

/** تأكيد احترافي بديل window.confirm لكل الإجراءات الحساسة. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "تأكيد",
  cancelLabel = "إلغاء",
  tone = "primary",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "vermilion" | "ink" | "lime";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <ActionDialog
      open={open}
      onClose={() => {
        if (!busy) onCancel();
      }}
      title={title}
      size="sm"
      dismissible={!busy}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="paper" size="md" onClick={onCancel} disabled={busy} className="w-full sm:w-auto">
            {cancelLabel}
          </Button>
          <Button type="button" variant={tone} size="md" onClick={onConfirm} disabled={busy} className="w-full sm:w-auto">
            {busy ? "جارٍ التنفيذ…" : confirmLabel}
          </Button>
        </div>
      }
    >
      <p className="text-[14.5px] font-semibold leading-[1.9] text-ink/80">{message}</p>
    </ActionDialog>
  );
}

export default ActionDialog;
