"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, CircleCheck, CircleHelp, Link2, Sparkles, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { GRADES, SUBJECTS } from "@/lib/board-types";
import { DEFAULT_POINTS } from "@/lib/gamification";
import { cn, parseYouTubeId } from "@/lib/utils";
import type { FeedPost } from "@/lib/board-types";

type Kind = "lesson" | "request";

function pointsForFallback(kind: string): number {
  return kind === "lesson" ? DEFAULT_POINTS.lesson : DEFAULT_POINTS.request;
}

async function publishRequest(payload: unknown) {
  const response = await fetch("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as { post?: FeedPost; pointsBalance?: number | null; pointsAwarded?: number; error?: string };
  if (!response.ok || !data.post) throw new Error(data.error ?? "مقدرناش ننشر دلوقتي");
  return { post: data.post, pointsBalance: data.pointsBalance ?? null, pointsAwarded: data.pointsAwarded ?? pointsForFallback(data.post.kind) };
}

/** نموذج نشر احترافي من خطوتين مع مراجعة قبل الإرسال. */
export function PublishComposer({
  defaultKind,
  onDone,
  onCancel,
}: {
  defaultKind: Kind;
  onDone: (post: FeedPost, message: string, pointsBalance: number | null, pointsAwarded: number) => void;
  onCancel: () => void;
}) {
  const [kind, setKind] = useState<Kind>(defaultKind);
  const [step, setStep] = useState<1 | 2>(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    subject: SUBJECTS[0] as string,
    grade: GRADES[2] as string,
    youtubeUrl: "",
    body: "",
    tags: "",
  });

  const videoId = useMemo(() => parseYouTubeId(form.youtubeUrl), [form.youtubeUrl]);
  const minBody = kind === "lesson" ? 20 : 15;
  const detailsValid = form.title.trim().length >= 6 && form.subject && form.grade;
  const contentValid =
    form.body.trim().length >= minBody && (kind === "request" || Boolean(videoId));
  const points = kind === "lesson" ? DEFAULT_POINTS.lesson : DEFAULT_POINTS.request;

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    setError(null);
    if (!detailsValid) {
      setStep(1);
      setError("كمّل العنوان والمادة والصف الأول");
      return;
    }
    if (!contentValid) {
      setError(kind === "lesson" ? "حط رابط يوتيوب صحيح واكتب تفاصيل كافية" : "اكتب تفاصيل كافية للطلب");
      return;
    }
    setBusy(true);
    try {
      const result = await publishRequest({
        kind,
        ...form,
        tags: form.tags.split(/[،,]+/).map((tag) => tag.trim()).filter(Boolean).slice(0, 6),
      });
      const awarded = result.pointsAwarded ?? points;
      onDone(
        result.post,
        kind === "lesson" ? `اتنشر الشرح واتضافت ليك ${awarded} نقطة` : `اتنشر الطلب واتضافت ليك ${awarded} نقطة`,
        result.pointsBalance,
        awarded,
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "مقدرناش ننشر دلوقتي");
    } finally {
      setBusy(false);
    }
  };

  const field =
    "min-h-[48px] w-full rounded-btn border-2 border-ink bg-paper px-3.5 text-[16px] font-semibold text-ink outline-none placeholder:text-ink/55 focus:border-cobalt sm:text-[14px]";
  const label = "mb-1.5 block text-[12.5px] font-extrabold text-ink/75";

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="نوع المنشور">
        <button
          type="button"
          onClick={() => { setKind("lesson"); setError(null); }}
          aria-pressed={kind === "lesson"}
          className={cn(
            "flex min-h-[58px] items-center justify-center gap-2 rounded-btn border-2 border-ink px-3 text-[13px] font-extrabold shadow-pop-sm",
            kind === "lesson" ? "bg-cobalt text-cream" : "bg-paper text-ink hover:bg-butter",
          )}
        >
          <Video className="h-5 w-5" aria-hidden="true" />
          شرح فيديو
        </button>
        <button
          type="button"
          onClick={() => { setKind("request"); setError(null); }}
          aria-pressed={kind === "request"}
          className={cn(
            "flex min-h-[58px] items-center justify-center gap-2 rounded-btn border-2 border-ink px-3 text-[13px] font-extrabold shadow-pop-sm",
            kind === "request" ? "bg-vermilion text-ink" : "bg-paper text-ink hover:bg-butter",
          )}
        >
          <CircleHelp className="h-5 w-5" aria-hidden="true" />
          طلب مساعدة
        </button>
      </div>

      <ol className="flex items-center gap-2 text-[11.5px] font-extrabold" aria-label="خطوات النشر">
        {[
          { id: 1, label: "البيانات الأساسية" },
          { id: 2, label: "المحتوى والمراجعة" },
        ].map((item, index) => (
          <li key={item.id} className="flex flex-1 items-center gap-2">
            <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink text-[12px]", step >= item.id ? "bg-lime text-ink" : "bg-paper text-ink/55")}>
              {step > item.id ? <CircleCheck className="h-4 w-4" aria-hidden="true" /> : item.id}
            </span>
            <span className={step >= item.id ? "text-ink" : "text-ink/50"}>{item.label}</span>
            {index === 0 ? <span className="mx-1 h-0.5 flex-1 bg-ink/20" aria-hidden="true" /> : null}
          </li>
        ))}
      </ol>

      {step === 1 ? (
        <div className="grid gap-4">
          <label>
            <span className={label}>{kind === "lesson" ? "عنوان الشرح" : "عنوان الطلب"}</span>
            <input
              className={field}
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder={kind === "lesson" ? "مثال: قانون نيوتن الثاني مع مسائل محلولة" : "مثال: مش فاهم قانون جاوس، حد يشرحلي؟"}
              maxLength={140}
              autoFocus
            />
            <span className="mt-1 block text-left text-[11px] font-bold text-ink/55" dir="ltr">
              {form.title.length}/140
            </span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="المادة"
              value={form.subject}
              onChange={(value) => update("subject", value)}
              options={SUBJECTS.map((subject) => ({ value: subject, label: subject }))}
              searchable
              required
            />
            <SelectField
              label="الصف الدراسي"
              value={form.grade}
              onChange={(value) => update("grade", value)}
              options={GRADES.map((grade) => ({ value: grade, label: grade }))}
              required
            />
          </div>
          <div className="rounded-btn border-2 border-dashed border-ink/25 bg-butter/70 p-3 text-[12.5px] font-semibold leading-relaxed text-ink/75">
            {kind === "lesson"
              ? "اكتب شرح واضح يساعد طالب ي فهم الدرس من أول مرة."
              : "كل ما كان وصف المشكلة أدق، كل ما الزمايل قدروا يساعدوك أسرع."}
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {kind === "lesson" ? (
            <label>
              <span className={label}>رابط فيديو يوتيوب</span>
              <span className="relative block">
                <Link2 className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/55" aria-hidden="true" />
                <input
                  className={cn(field, "pr-10")}
                  dir="ltr"
                  value={form.youtubeUrl}
                  onChange={(event) => update("youtubeUrl", event.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  inputMode="url"
                />
              </span>
              <span className={cn("mt-1.5 block text-[11.5px] font-bold", videoId ? "text-cobalt" : "text-ink/60")}>
                {videoId ? "الرابط صحيح — هيتشغّل داخل المنصة للمسجلين فقط" : "الصق رابط يوتيوب كامل أو معرّف الفيديو"}
              </span>
            </label>
          ) : null}

          <label>
            <span className={label}>{kind === "lesson" ? "تفاصيل الشرح وأهم النقاط" : "اشرح طلبك بالتفصيل"}</span>
            <textarea
              className={cn(field, "min-h-[150px] resize-y py-3 leading-relaxed")}
              value={form.body}
              onChange={(event) => update("body", event.target.value.slice(0, 1800))}
              placeholder={kind === "lesson" ? "ملخص الشرح، أهم النقاط، الصفحة في الكتاب…" : "إيه الجزء اللي واقف قدامك، وإيه اللي جربته لحد دلوقتي…"}
            />
            <span className="mt-1 flex justify-between text-[11px] font-bold text-ink/55">
              <span>الحد الأدنى {minBody} حرف</span>
              <span dir="ltr">{form.body.length}/1800</span>
            </span>
          </label>

          <label>
            <span className={label}>وسوم (اختياري، افصل بفاصلة)</span>
            <input className={field} value={form.tags} onChange={(event) => update("tags", event.target.value)} placeholder="مسائل، ملخص، مراجعة" maxLength={160} />
          </label>

          <div className="rounded-card border-2 border-ink bg-butter p-4" aria-label="مراجعة المنشور">
            <p className="flex items-center gap-2 text-[11.5px] font-extrabold text-cobalt">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              مراجعة سريعة قبل النشر
            </p>
            <h3 className="mt-2 break-words font-lalezar text-[18px] leading-snug text-ink">{form.title || "عنوان المنشور"}</h3>
            <p className="mt-1 text-[12px] font-bold text-ink/65">
              {form.subject} · {form.grade} · {kind === "lesson" ? "شرح فيديو" : "طلب مساعدة"}
            </p>
            <p className="mt-2 inline-flex rounded-full border-2 border-ink bg-lime px-3 py-1 text-[11.5px] font-extrabold text-ink">
              نقاط تُضاف بعد النشر حسب إعدادات المنصة
            </p>
          </div>
        </div>
      )}

      {error ? (
        <p role="alert" className="rounded-btn border-2 border-ink bg-vermilion px-3.5 py-2.5 text-[13px] font-extrabold text-ink">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-2 border-t-2 border-dashed border-ink/15 pt-4 sm:flex-row sm:justify-between">
        <Button type="button" variant="paper" size="md" onClick={step === 1 ? onCancel : () => { setStep(1); setError(null); }} disabled={busy}>
          {step === 1 ? "إلغاء" : "رجوع"}
        </Button>
        {step === 1 ? (
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!detailsValid}
            onClick={() => { setStep(2); setError(null); }}
            icon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            كمّل المحتوى
          </Button>
        ) : (
          <Button type="button" variant={kind === "lesson" ? "primary" : "vermilion"} size="md" disabled={busy || !contentValid} onClick={submit}>
            {busy ? "جارٍ النشر…" : kind === "lesson" ? "انشر الشرح" : "انشر الطلب"}
          </Button>
        )}
      </div>
    </div>
  );
}

export default PublishComposer;
