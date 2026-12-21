"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { LogoImage } from "@/components/brand/LogoImage";
import { Button } from "@/components/ui/Button";

export function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("elsayedhasaneisa1@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "adminLogin", email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "بيانات غير صحيحة");
        return;
      }
      router.refresh();
    } catch {
      setError("الاتصال مقطوع، جرّب تاني");
    } finally {
      setBusy(false);
    }
  };

  const field =
    "min-h-[48px] w-full rounded-btn border-2 border-ink bg-paper px-3.5 text-[16px] font-semibold text-ink outline-none focus:border-cobalt sm:text-[14px]";

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-cream px-4 py-10">
      <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.06]" aria-hidden="true" />
      <section className="relative w-full max-w-[440px] rounded-hero border-[3px] border-ink bg-paper p-6 shadow-pop sm:p-8">
        <LogoImage size={64} className="mx-auto" />
        <h1 className="mt-4 text-center font-lalezar text-[28px] text-ink">دخول المالك</h1>
        <p className="mt-2 text-center text-[13px] font-semibold leading-relaxed text-ink/70">
          هذه المنطقة محمية ولا تتاح إلا لحساب المالك الموجود في قاعدة البيانات.
        </p>
        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-extrabold text-ink/75">البريد الإلكتروني</span>
            <span className="relative block">
              <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/62" />
              <input
                className={`${field} pr-10`}
                dir="ltr"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </span>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-extrabold text-ink/75">كلمة المرور</span>
            <span className="relative block">
              <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/62" />
              <input
                className={`${field} pr-10`}
                dir="ltr"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </span>
          </label>
          {error ? (
            <p role="alert" className="rounded-btn border-2 border-ink bg-vermilion px-3 py-2 text-[13px] font-extrabold text-ink">
              {error}
            </p>
          ) : null}
          <Button type="submit" variant="primary" size="lg" disabled={busy} className="w-full">
            {busy ? "جارٍ الدخول…" : "دخول لوحة المالك"}
          </Button>
        </form>
      </section>
    </main>
  );
}

export default AdminLogin;
