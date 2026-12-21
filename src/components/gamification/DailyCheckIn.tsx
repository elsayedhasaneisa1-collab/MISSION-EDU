"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/ToastProvider";
import { AUTH_CHANGED_EVENT, notifyPointsChanged, type PointsChangedDetail } from "@/lib/client-events";
import { cairoDay } from "@/lib/gamification";

const DAY_KEY = "mission-edu-checkin-day";
const GUEST_KEY = "mission-edu-checkin-guest-until";

type CheckInResponse = PointsChangedDetail & { alreadyDone: boolean };

/**
 * دخول يومي مرة واحدة بتوقيت القاهرة. الزائر بياخد مهلة قصيرة لتوفير الطلبات،
 * لكن نجاح تسجيل الدخول بيعيد المحاولة فوراً عشان الطالب الجديد ياخد نقاطه.
 */
export function DailyCheckIn() {
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const run = async (force = false) => {
      const today = cairoDay();
      try {
        if (localStorage.getItem(DAY_KEY) === today) return;
        if (!force && Number(sessionStorage.getItem(GUEST_KEY) ?? 0) > Date.now()) return;
      } catch {
        // التخزين مش متاح؛ السيرفر ما زال هو مصدر الحماية الأساسي.
      }

      try {
        const response = await fetch("/api/checkin", { method: "POST", credentials: "same-origin" });
        if (cancelled) return;
        if (response.status === 401) {
          try {
            sessionStorage.setItem(GUEST_KEY, String(Date.now() + 30_000));
          } catch {}
          return;
        }
        if (!response.ok) return;

        const data = (await response.json()) as CheckInResponse;
        try {
          localStorage.setItem(DAY_KEY, today);
          sessionStorage.removeItem(GUEST_KEY);
        } catch {}

        notifyPointsChanged({
          pointsBalance: data.pointsBalance,
          streak: data.streak,
          longestStreak: data.longestStreak,
          awarded: data.awarded,
        });

        if (!data.alreadyDone) {
          toast.notify({
            type: "success",
            title: "أهلاً بيك تاني!",
            message: `اتضاف لك ${data.awarded.toLocaleString("en-US")} نقطة · استريك ${data.streak.toLocaleString("en-US")} يوم`,
          });
        }
        router.refresh();
      } catch {
        // فقدان الشبكة مش بيأثر على النقاط المحفوظة؛ المحاولة الجاية تكمل.
      }
    };

    void run();
    const onAuthChanged = () => {
      try {
        sessionStorage.removeItem(GUEST_KEY);
      } catch {}
      void run(true);
    };
    window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    };
  }, [router, toast]);

  return null;
}

export default DailyCheckIn;
