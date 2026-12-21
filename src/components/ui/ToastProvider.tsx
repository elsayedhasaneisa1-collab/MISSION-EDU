"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** نظام إشعارات موحّد: نجاح، خطأ، تحذير، معلومة. */

export type ToastType = "success" | "error" | "warning" | "info";
export type ToastInput = { type?: ToastType; title?: string; message: string; duration?: number };
type ToastItem = { id: number; type: ToastType; title?: string; message: string };
type ToastApi = { notify: (input: ToastInput) => void };

const ToastContext = createContext<ToastApi>({ notify: () => {} });

const STYLE: Record<ToastType, string> = {
  success: "bg-lime text-ink",
  error: "bg-vermilion text-ink",
  warning: "bg-tangerine text-ink",
  info: "bg-cobalt text-cream",
};

const ICON: Record<ToastType, ReactNode> = {
  success: <CircleCheck className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />,
  error: <CircleX className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />,
  warning: <TriangleAlert className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />,
  info: <Info className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);
  const reduce = useReducedMotion();

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (input: ToastInput) => {
      nextId.current += 1;
      const id = nextId.current;
      setItems((list) => [
        ...list.slice(-2),
        { id, type: input.type ?? "info", title: input.title, message: input.message.slice(0, 240) },
      ]);
      window.setTimeout(() => dismiss(id), input.duration ?? 4200);
    },
    [dismiss],
  );

  const api = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-3 sm:bottom-6"
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              role={item.type === "error" ? "alert" : "status"}
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "pointer-events-auto flex w-full max-w-[420px] items-start gap-3 rounded-card border-[3px] border-ink p-3.5 shadow-pop",
                STYLE[item.type],
              )}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] border-2 border-ink bg-paper text-ink">
                {ICON[item.type]}
              </span>
              <div className="min-w-0 flex-1">
                {item.title ? <p className="font-lalezar text-[16px] leading-tight">{item.title}</p> : null}
                <p className="text-[13.5px] font-bold leading-relaxed">{item.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="إغلاق التنبيه"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper text-ink"
              >
                <X className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  return useContext(ToastContext);
}
