"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, GraduationCap, Lock, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { GENDERS, GOVERNORATES, REGISTRATION_GRADES, isValidEgyptianPhone, normalizePhone, normalizeUsername } from "@/lib/registration";
import type { FeedAuthor } from "@/lib/board-types";
import { cn } from "@/lib/utils";
import { notifyAuthChanged } from "@/lib/client-events";

type Mode = "register" | "login";

export function AuthForm({
  onDone,
  initialMode = "register",
  redirectTo,
}: {
  onDone?: (me: FeedAuthor, message: string) => void;
  initialMode?: Mode;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    governorate: "القاهرة",
    gender: "",
    grade: "تالتة ثانوي",
    handle: "",
    password: "",
    confirmPassword: "",
  });

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const passwordScore = [form.password.length >= 8, /[A-Z]/.test(form.password), /[0-9]/.test(form.password), /[^A-Za-z0-9]/.test(form.password)].filter(Boolean).length;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (mode === "register") {
      if (form.name.trim().length < 3) return setError("اكتب اسمك كامل (٣ حروف على الأقل)");
      if (!isValidEgyptianPhone(form.phone)) return setError("اكتب رقم موبايل مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015");
      if (!GENDERS.some((item) => item.value === form.gender)) return setError("اختار النوع");
      if (!REGISTRATION_GRADES.includes(form.grade as (typeof REGISTRATION_GRADES)[number])) return setError("اختار الصف الدراسي");
      if (normalizeUsername(form.handle).length < 3) return setError("اليوزر لازم ٣ حروف أو أرقام إنجليزية على الأقل");
      if (form.password.length < 8) return setError("كلمة المرور لازم ٨ حروف على الأقل");
      if (form.password !== form.confirmPassword) return setError("كلمة المرور وتأكيدها مش متطابقين");
    } else if (!isValidEgyptianPhone(form.phone) || !form.password) {
      return setError("اكتب رقم موبايل صحيح وكلمة المرور");
    }

    setBusy(true);
    try {
      const payload = mode === "register"
        ? { action: "register", ...form, phone: normalizePhone(form.phone), handle: normalizeUsername(form.handle) }
        : { action: "login", phone: normalizePhone(form.phone), password: form.password };
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { student?: FeedAuthor; error?: string };
      if (!response.ok || !data.student) {
        setError(data.error ?? "حصلت مشكلة، جرّب تاني");
        return;
      }
      const message = mode === "register" ? `أهلاً بيك يا ${data.student.name}! حسابك جاهز` : `أهلاً بعودتك يا ${data.student.name}`;
      onDone?.(data.student, message);
      notifyAuthChanged();
      if (redirectTo) {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setError("الاتصال بالمنصة مقطوع، جرّب تاني");
    } finally {
      setBusy(false);
    }
  };

  const field = "min-h-[50px] w-full rounded-btn border-2 border-ink bg-paper px-3.5 text-[16px] font-semibold text-ink shadow-pop-sm outline-none placeholder:text-ink/50 focus:border-cobalt sm:text-[14px]";
  const label = "mb-1.5 block text-[12.5px] font-extrabold text-ink/75";

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <div className="grid grid-cols-2 gap-2 rounded-btn border-2 border-ink bg-paper p-1.5 shadow-pop-sm" role="tablist" aria-label="تسجيل أو دخول">
        {([{ id: "register", label: "حساب جديد" }, { id: "login", label: "دخول بالهاتف" }] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => { setMode(tab.id); setError(null); }}
            className={cn("min-h-[44px] rounded-[12px] px-3 text-[13px] font-extrabold transition-colors", mode === tab.id ? "bg-cobalt text-cream" : "text-ink/70 hover:bg-butter")}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "register" ? (
        <>
          <section className="grid gap-4 rounded-card border-2 border-ink/15 bg-butter/45 p-4" aria-labelledby="personal-data-title">
            <h3 id="personal-data-title" className="flex items-center gap-2 font-lalezar text-[18px] text-ink">
              <User className="h-4.5 w-4.5 text-cobalt" aria-hidden="true" />
              بياناتك الأساسية
            </h3>
            <label className="block">
              <span className={label}>الاسم</span>
              <input className={field} value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="الاسم الكامل" autoComplete="name" required minLength={3} maxLength={60} />
            </label>
            <label className="block">
              <span className={label}>رقم الموبايل</span>
              <input className={field} dir="ltr" inputMode="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="01xxxxxxxxx" autoComplete="tel" required />
              <span className="mt-1 block text-[11px] font-semibold text-ink/60">ده اللي هتدخل بيه بعد كده</span>
            </label>
          </section>

          <section className="grid gap-4 rounded-card border-2 border-ink/15 bg-butter/45 p-4 sm:grid-cols-2" aria-labelledby="study-data-title">
            <h3 id="study-data-title" className="flex items-center gap-2 font-lalezar text-[18px] text-ink sm:col-span-2">
              <GraduationCap className="h-4.5 w-4.5 text-cobalt" aria-hidden="true" />
              بيانات الدراسة
            </h3>
            <SelectField
              label="المحافظة"
              value={form.governorate}
              onChange={(value) => update("governorate", value)}
              options={GOVERNORATES.map((item) => ({ value: item, label: item }))}
              icon={<MapPin className="h-4.5 w-4.5" aria-hidden="true" />}
              searchable
              required
            />
            <SelectField
              label="النوع"
              value={form.gender}
              onChange={(value) => update("gender", value)}
              options={GENDERS.map((item) => ({ value: item.value, label: item.label }))}
              placeholder="اختار النوع"
              required
            />
            <SelectField
              label="الصف الدراسي"
              value={form.grade}
              onChange={(value) => update("grade", value)}
              options={REGISTRATION_GRADES.map((item) => ({ value: item, label: item }))}
              required
              className="sm:col-span-2"
            />
          </section>
        </>
      ) : (
        <section className="rounded-card border-2 border-ink/15 bg-butter/45 p-4">
          <label className="block">
            <span className={label}>رقم الموبايل</span>
            <input className={field} dir="ltr" inputMode="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="01xxxxxxxxx" autoComplete="tel" required />
          </label>
        </section>
      )}

      <section className="grid gap-4 rounded-card border-2 border-ink/15 bg-butter/45 p-4" aria-labelledby="security-data-title">
        <h3 id="security-data-title" className="flex items-center gap-2 font-lalezar text-[18px] text-ink">
          <Lock className="h-4.5 w-4.5 text-cobalt" aria-hidden="true" />
          الأمان والدخول
        </h3>
        {mode === "register" ? (
          <label className="block">
            <span className={label}>اليوزر</span>
            <input className={field} dir="ltr" value={form.handle} onChange={(e) => update("handle", e.target.value)} placeholder="username" autoComplete="username" required minLength={3} maxLength={32} />
            <span className="mt-1 block text-[11px] font-semibold text-ink/60">حروف إنجليزية وأرقام وشرطة فقط</span>
          </label>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>كلمة المرور</span>
            <span className="relative block">
              <input className={cn(field, "pl-12")} type={showPassword ? "text" : "password"} dir="ltr" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="٨ حروف على الأقل" autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={8} />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink/70 hover:bg-butter">
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </span>
          </label>
          {mode === "register" ? (
            <label className="block">
              <span className={label}>تأكيد كلمة المرور</span>
              <input className={field} type={showPassword ? "text" : "password"} dir="ltr" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} placeholder="اكتبها تاني" autoComplete="new-password" required minLength={8} />
            </label>
          ) : null}
        </div>
        {mode === "register" && form.password ? (
          <div aria-live="polite">
            <div className="flex gap-1" aria-hidden="true">
              {[1, 2, 3, 4].map((score) => (
                <span key={score} className={cn("h-1.5 flex-1 rounded-full", score <= passwordScore ? (passwordScore >= 3 ? "bg-lime" : "bg-tangerine") : "bg-ink/15")} />
              ))}
            </div>
            <p className="mt-1 text-[11px] font-bold text-ink/60">
              {passwordScore >= 3 ? "كلمة مرور قوية" : "زوّد حروف كبيرة أو أرقام أو رموز"}
            </p>
          </div>
        ) : null}
      </section>

      {error ? <p role="alert" className="rounded-btn border-2 border-ink bg-vermilion px-3.5 py-2.5 text-[13px] font-extrabold text-ink">{error}</p> : null}

      <Button type="submit" variant="primary" size="lg" disabled={busy} icon={<ArrowLeft className="h-5 w-5" aria-hidden="true" />} className="w-full">
        {busy ? "ثانية واحدة…" : mode === "register" ? "اعمل الحساب وابدأ" : "ادخل برقم الهاتف"}
      </Button>
      <p className="text-center text-[11.5px] font-semibold leading-relaxed text-ink/62">
        كلمة المرور مش بتظهر للطلاب، والبيانات بتتحفظ بأمان.
      </p>
    </form>
  );
}

export default AuthForm;
