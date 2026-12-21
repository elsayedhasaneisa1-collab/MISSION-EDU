"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Lock, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ChoiceCards, PopSelect, type PopSelectOption } from "@/components/ui/PopSelect";
import { useToast } from "@/components/ui/ToastProvider";
import {
  GENDERS,
  GOVERNORATE_ITEMS,
  GRADE_ITEMS,
  REGISTRATION_GRADES,
  isValidEgyptianPhone,
  normalizePhone,
  normalizeUsername,
} from "@/lib/registration";
import type { FeedAuthor } from "@/lib/board-types";
import { cn } from "@/lib/utils";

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
  const toast = useToast();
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

  const govOptions = useMemo<PopSelectOption[]>(
    () =>
      GOVERNORATE_ITEMS.map((item) => ({
        value: item.name,
        label: item.name,
        group: item.region,
        badge: item.region,
      })),
    [],
  );

  const genderCards = useMemo(
    () =>
      GENDERS.map((g) => ({
        value: g.value,
        label: g.label,
        hint: g.hint,
        image: g.avatar,
      })),
    [],
  );

  const gradeCards = useMemo(
    () =>
      GRADE_ITEMS.map((g) => ({
        value: g.value,
        label: g.label,
        badge: g.badge,
        hint: g.hint,
      })),
    [],
  );

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (mode === "register") {
      if (form.name.trim().length < 3) return setError("اكتب اسمك كامل (٣ حروف على الأقل)");
      if (!isValidEgyptianPhone(form.phone)) return setError("اكتب رقم موبايل مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015");
      if (!GENDERS.some((item) => item.value === form.gender)) return setError("اختار النوع (ذكر أو أنثى)");
      if (!REGISTRATION_GRADES.includes(form.grade as (typeof REGISTRATION_GRADES)[number])) return setError("اختار الصف الدراسي");
      if (normalizeUsername(form.handle).length < 3) return setError("اليوزر لازم ٣ حروف أو أرقام إنجليزية على الأقل");
      if (form.password.length < 8) return setError("كلمة المرور لازم ٨ حروف على الأقل");
      if (form.password !== form.confirmPassword) return setError("كلمة المرور وتأكيدها مش متطابقين");
    } else if (!isValidEgyptianPhone(form.phone) || !form.password) {
      return setError("اكتب رقم الموبايل وكلمة المرور");
    }

    setBusy(true);
    try {
      const payload =
        mode === "register"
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
      const message = mode === "register" ? `أهلاً بيك يا ${data.student.name}! حسابك جاهز وكسبت نقاط البداية` : `أهلاً بعودتك يا ${data.student.name}`;
      if (onDone) {
        onDone(data.student, message);
      } else {
        toast.notify({ type: "success", title: mode === "register" ? "مبروك!" : "أهلاً بيك", message });
      }
      if (redirectTo) window.location.assign(redirectTo);
    } catch {
      setError("الاتصال بالمنصة مقطوع، جرّب تاني");
    } finally {
      setBusy(false);
    }
  };

  const field =
    "min-h-[48px] w-full rounded-btn border-2 border-ink bg-paper px-3.5 text-[16px] font-semibold text-ink outline-none placeholder:text-ink/62 focus:border-cobalt sm:text-[14px]";
  const label = "text-[12.5px] font-extrabold text-ink/75";

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-2 gap-2 rounded-full border-2 border-ink bg-paper p-1.5" role="tablist" aria-label="تسجيل أو دخول">
        {([
          { id: "register", label: "حساب جديد" },
          { id: "login", label: "دخول بالهاتف" },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => {
              setMode(tab.id);
              setError(null);
            }}
            className={cn(
              "min-h-[42px] rounded-full px-3 text-[13px] font-extrabold transition-colors",
              mode === tab.id ? "bg-cobalt text-cream shadow-pop-sm" : "text-ink/70 hover:bg-butter",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "register" ? (
        <div className="flex flex-col gap-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className={label}>الاسم</span>
              <input
                className={field}
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="الاسم الكامل"
                autoComplete="name"
                required
                minLength={3}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={label}>رقم الموبايل</span>
              <input
                className={field}
                dir="ltr"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="01xxxxxxxxx"
                autoComplete="tel"
                required
              />
            </label>
            <PopSelect
              label="المحافظة"
              sheetTitle="اختار محافظتك"
              value={form.governorate}
              onChange={(val) => update("governorate", val)}
              options={govOptions}
              searchable
              searchPlaceholder="ابحث عن المحافظة (مثال: القاهرة، الجيزة…)"
              icon={<MapPin className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <ChoiceCards label="النوع" value={form.gender} onChange={(val) => update("gender", val)} options={genderCards} columns={2} />

          <ChoiceCards label="الصف الدراسي" value={form.grade} onChange={(val) => update("grade", val)} options={gradeCards} columns={3} />

          <label className="flex flex-col gap-1.5">
            <span className={label}>اليوزر</span>
            <input
              className={field}
              dir="ltr"
              value={form.handle}
              onChange={(e) => update("handle", e.target.value)}
              placeholder="username"
              autoComplete="username"
              required
              minLength={3}
            />
            <span className="text-[11px] font-semibold text-ink/62">حروف إنجليزية وأرقام وشرطة فقط</span>
          </label>
        </div>
      ) : (
        <label className="flex flex-col gap-1.5">
          <span className={label}>رقم الموبايل</span>
          <input
            className={field}
            dir="ltr"
            inputMode="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="01xxxxxxxxx"
            autoComplete="tel"
            required
          />
        </label>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className={cn("flex flex-col gap-1.5", mode === "login" && "sm:col-span-2")}>
          <span className={label}>كلمة المرور</span>
          <span className="relative block">
            <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/62" aria-hidden="true" />
            <input
              className={cn(field, "pr-10 pl-11")}
              type={showPassword ? "text" : "password"}
              dir="ltr"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="كلمة المرور (٨ حروف على الأقل)"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              required
              minLength={8}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink/70 hover:bg-butter"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
        </label>
        {mode === "register" ? (
          <label className="flex flex-col gap-1.5">
            <span className={label}>تأكيد كلمة المرور</span>
            <input
              className={field}
              type={showPassword ? "text" : "password"}
              dir="ltr"
              value={form.confirmPassword}
              onChange={(e) => update("confirmPassword", e.target.value)}
              placeholder="اكتبها تاني"
              autoComplete="new-password"
              required
              minLength={8}
            />
          </label>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-btn border-2 border-ink bg-vermilion px-3.5 py-2.5 text-[13px] font-extrabold text-ink">
          {error}
        </p>
      ) : null}

      <Button type="submit" variant="primary" size="lg" disabled={busy} icon={<ArrowLeft className="h-5 w-5" />} className="w-full">
        {busy ? "ثانية واحدة…" : mode === "register" ? "اعمل الحساب" : "ادخل برقم الهاتف"}
      </Button>
      <p className="flex items-center justify-center gap-2 text-center text-[11.5px] font-semibold text-ink/62">
        <User className="h-3.5 w-3.5" aria-hidden="true" />
        كلمة المرور مش بتظهر للطلاب، والبيانات بتتحفظ بأمان.
      </p>
    </form>
  );
}

export default AuthForm;
