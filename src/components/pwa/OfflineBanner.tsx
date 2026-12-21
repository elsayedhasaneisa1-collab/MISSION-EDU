"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Gamepad2, WifiOff } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

/** شريط ذكي يظهر لو النت قطع أثناء التصفح ويحولك للعبة الأوفلاين بضغطة واحدة. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const goOffline = () => {
      setOffline(true);
      toast.notify({
        type: "warning",
        title: "النت قطع!",
        message: "متقلقش.. تقدر تلعب لعبة الأوفلاين لحد ما الاتصال يرجع.",
      });
    };
    const goOnline = () => {
      setOffline(false);
      toast.notify({
        type: "success",
        title: "النت رجع تاني!",
        message: "تقدر تكمّل مذاكرتك وتفاعلك على المنصة دلوقتي.",
      });
    };

    const initTimer = window.setTimeout(() => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        setOffline(true);
      }
    }, 0);

    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, [toast]);

  if (!offline) return null;

  return (
    <div role="status" className="w-full border-b-[3px] border-ink bg-ink text-cream">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <p className="flex items-center gap-2 text-[12.5px] font-extrabold text-lime">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          مفيش اتصال بالإنترنت حالياً — تقدر تتسلى بلعبة الأوفلاين!
        </p>
        <Link
          href="/game"
          className="press-pop inline-flex min-h-[34px] items-center gap-1.5 rounded-full border-2 border-ink bg-lime px-3.5 text-[12px] font-extrabold text-ink"
        >
          <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          العب أوفلاين
        </Link>
      </div>
    </div>
  );
}

export default OfflineBanner;
