"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { cn } from "@/lib/utils";

export function ShareProfileButton({ handle, className }: { handle: string; className?: string }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? `/u/${handle}` : `${window.location.origin}/u/${handle}`;

  const share = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "بطاقة MISSION EDU", text: `شوف بطاقة @${handle} على MISSION EDU`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.notify({ type: "success", title: "تم نسخ الرابط", message: "ابعت بطاقتك لأصحابك." });
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.notify({ type: "error", message: "مقدرناش نشارك البطاقة، انسخ الرابط من المتصفح." });
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className={cn(
        "press-pop inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-[3px] border-ink bg-lime px-4 text-[13.5px] font-extrabold text-ink shadow-pop-sm",
        className,
      )}
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
      {copied ? "تم النسخ" : "مشاركة بطاقتي"}
    </button>
  );
}

export default ShareProfileButton;
