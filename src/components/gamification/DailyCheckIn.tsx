"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { cairoDay } from "@/lib/gamification";

const DAY_KEY = "mission-edu-checkin-day";
const GUEST_KEY = "mission-edu-checkin-guest-until";

/**
 * بيكلّم /api/checkin مرة واحدة في اليوم لكل متصفح (توقيت القاهرة).
 * السيرفر هو اللي بيحسب النقاط بأمان، والـ localStorage بيقلل الطلبات بس.
 */
export function DailyCheckIn() {
  const toast = useToast();

  useEffect(() => {
    const today = cairoDay();
    try {
      if (localStorage.getItem(DAY_KEY) === today) return;
      if (Number(localStorage.getItem(GUEST_KEY) ?? 0) > Date.now()) return;
    } catch {
      // التخزين مش متاح؛ نكمل بدون تحسين
    }

    let cancelled = false;
    fetch("/api/checkin", { method: "POST", credentials: "same-origin" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          try {
            localStorage.setItem(GUEST_KEY, String(Date.now() + 2 * 60_000));
          } catch {}
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as { alreadyDone: boolean; awarded: number; streak: number };
        try {
          localStorage.setItem(DAY_KEY, today);
        } catch {}
        if (!data.alreadyDone) {
          toast.notify({
            type: "success",
            title: "أهلاً بيك تاني!",
            message: `اتضاف لك ${data.awarded.toLocaleString("en-US")} نقطة · استريك ${data.streak.toLocaleString("en-US")} يوم`,
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [toast]);

  return null;
}

export default DailyCheckIn;
