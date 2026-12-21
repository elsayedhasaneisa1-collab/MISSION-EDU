"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

/** تسجيل Service Worker وزر تثبيت التطبيق على الموبايل والكمبيوتر. */
export function InstallPrompt() {
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const toast = useToast();

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onPrompt = (event: Event) => {
      if (window.matchMedia("(display-mode: standalone)").matches) return;
      event.preventDefault();
      setDeferred(event as InstallEvent);
    };
    const onInstalled = () => {
      setDeferred(null);
      toast.notify({ type: "success", message: "التطبيق اتثبّت على جهازك. افتحه من الشاشة الرئيسية." });
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [toast]);

  if (!deferred) return null;

  return (
    <button
      type="button"
      onClick={async () => {
        await deferred.prompt();
        const choice = await deferred.userChoice;
        setDeferred(null);
        if (choice.outcome === "dismissed") {
          toast.notify({ type: "info", message: "تقدر تثبّته في أي وقت من زر التثبيت." });
        }
      }}
      className="press-pop inline-flex min-h-[44px] items-center gap-2 rounded-full border-[3px] border-ink bg-lime px-4 text-[13.5px] font-extrabold text-ink shadow-pop-sm"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      ثبّت التطبيق على جهازك
    </button>
  );
}

export default InstallPrompt;
