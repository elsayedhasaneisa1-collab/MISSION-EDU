"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CircleCheck,
  Clock,
  GraduationCap,
  Play,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import { getIcon } from "@/lib/icons";
import { ButtonLink } from "@/components/ui/Button";
import { PopSelect } from "@/components/ui/PopSelect";
import { Reveal } from "@/components/ui/Reveal";
import { GRADE_ITEMS } from "@/lib/registration";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { FeedPost } from "@/lib/board-types";
import {
  BRANCHES,
  GRADE_OPTIONS,
  LEARNING_PATHS,
  pathProgress,
  totalLearningUnits,
  type BranchFilter,
  type LearningPath,
} from "@/lib/learning-catalog";
import { cn, timeAgoAr } from "@/lib/utils";
import type { Tone } from "@/lib/site-config";

const SKIN: Record<Tone, { box: string; icon: string; bar: string }> = {
  cobalt: { box: "bg-cobalt text-cream", icon: "bg-lime text-ink", bar: "bg-cobalt" },
  vermilion: { box: "bg-paper text-ink", icon: "bg-vermilion text-ink", bar: "bg-vermilion" },
  lime: { box: "bg-paper text-ink", icon: "bg-lime text-ink", bar: "bg-ink" },
  tangerine: { box: "bg-paper text-ink", icon: "bg-tangerine text-ink", bar: "bg-tangerine" },
  ink: { box: "bg-ink text-cream", icon: "bg-lime text-ink", bar: "bg-ink" },
  cream: { box: "bg-paper text-ink", icon: "bg-cream text-ink", bar: "bg-cobalt" },
};

const ACTIVITIES = [
  { label: "فهم", tone: "bg-cobalt text-cream" },
  { label: "شرح", tone: "bg-vermilion text-ink" },
  { label: "تطبيق", tone: "bg-tangerine text-ink" },
  { label: "مراجعة", tone: "bg-lime text-ink" },
];

type LearningHubProps = {
  lessons: FeedPost[];
  studentId: string | null;
  initialGrade: string;
  initialBranch?: BranchFilter;
  initialSubject?: string;
};

type SavedProgress = {
  grade?: string;
  completed?: string[];
  daily?: string[];
  day?: string;
};

export function LearningHub({
  lessons,
  studentId,
  initialGrade,
  initialBranch = "الكل",
  initialSubject = "",
}: LearningHubProps) {
  const storageKey = `mission-edu-learning-v1:${studentId ?? "guest"}`;
  const todayDate = new Date().toISOString().slice(0, 10);
  const initialPath = LEARNING_PATHS.find((item) => item.subject === initialSubject);
  const [grade, setGrade] = useState(initialGrade);
  const [branch, setBranch] = useState<BranchFilter>(initialBranch);
  const [query, setQuery] = useState("");
  const [completed, setCompleted] = useState<Set<string>>(() => new Set());
  const [dailyDone, setDailyDone] = useState<Set<string>>(() => new Set());
  const [expandedPath, setExpandedPath] = useState<string | null>(initialPath?.id ?? null);
  const [hydrated, setHydrated] = useState(false);

  // استرجاع التقدم بعد أول رسم لتجنب اختلاف SSR عن localStorage.
  useEffect(() => {
    let live = true;
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          const saved = JSON.parse(raw) as SavedProgress;
          if (live && saved.grade && GRADE_OPTIONS.includes(saved.grade as (typeof GRADE_OPTIONS)[number])) {
            setGrade(saved.grade);
          }
          if (live && Array.isArray(saved.completed)) {
            setCompleted(new Set(saved.completed.filter((id) => typeof id === "string")));
          }
          if (live && saved.day === todayDate && Array.isArray(saved.daily)) {
            setDailyDone(new Set(saved.daily.filter((id) => typeof id === "string")));
          }
        }
      } catch {
        // تخزين غير صالح؟ نبدأ بتقدم نظيف من غير تعطيل الصفحة.
      }
      if (live) setHydrated(true);
    }, 0);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [storageKey, todayDate]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ grade, completed: [...completed], daily: [...dailyDone], day: todayDate }),
      );
    } catch {
      // المتصفح قد يمنع التخزين؛ استخدام المسارات يظل شغالاً خلال الجلسة.
    }
  }, [completed, dailyDone, grade, hydrated, storageKey, todayDate]);

  const filteredPaths = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ar-EG");
    return LEARNING_PATHS.filter((path) => {
      const matchesBranch = branch === "الكل" || path.branch === branch;
      const matchesQuery =
        !normalized ||
        `${path.subject} ${path.title} ${path.description}`.toLocaleLowerCase("ar-EG").includes(normalized);
      return matchesBranch && matchesQuery;
    });
  }, [branch, query]);

  const totalDone = LEARNING_PATHS.reduce(
    (sum, path) => sum + path.units.filter((unit) => completed.has(`${path.id}:${unit.id}`)).length,
    0,
  );
  const totalUnits = totalLearningUnits();
  const overallProgress = totalUnits === 0 ? 0 : Math.round((totalDone / totalUnits) * 100);
  const selectedPath = LEARNING_PATHS.find((path) => path.id === expandedPath);
  const visibleLessons = lessons
    .filter((lesson) => (!lesson.grade || lesson.grade === grade) && (!selectedPath || lesson.subject === selectedPath.subject))
    .slice(0, 6);
  const todayTasks = [
    { id: "today-understand", label: "افهم فكرة درس واحد", icon: "Lightbulb" },
    { id: "today-practice", label: "حل ٣ أسئلة بإيدك", icon: "PenLine" },
    { id: "today-help", label: "ساعد زميل بشرح أو رد", icon: "HandHeart" },
  ];

  const toggleUnit = (pathId: string, unitId: string) => {
    const id = `${pathId}:${unitId}`;
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleDaily = (id: string) => {
    setDailyDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePath = (pathId: string) => {
    setExpandedPath((current) => (current === pathId ? null : pathId));
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream pb-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px]" aria-hidden="true">
        <div className="dot-pattern absolute inset-0 text-ink opacity-[0.055]" />
        <div className="blob-cobalt absolute -right-28 top-12 h-72 w-72" />
        <div className="blob-lime absolute -left-24 top-60 h-80 w-80" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-4 py-7 sm:px-6 sm:py-10">
        {/* مقدمة تعليمية */}
        <section className="relative overflow-hidden rounded-hero border-[3px] border-ink bg-ink p-5 text-cream shadow-pop-lime sm:p-8 lg:p-10">
          <div className="dot-pattern pointer-events-none absolute inset-0 text-cream opacity-[0.07]" aria-hidden="true" />
          <div className="blob-cobalt pointer-events-none absolute -left-16 -top-16 h-64 w-64" aria-hidden="true" />
          <div className="relative grid items-center gap-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]">
            <div>
              <span className="tilt-a inline-flex items-center gap-2 rounded-full border-2 border-ink bg-lime px-3.5 py-1.5 text-[12px] font-extrabold text-ink shadow-pop-sm">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                مركز التعلّم · الثانوية العامة
              </span>
              <h1 className="mt-4 max-w-3xl font-lalezar text-[clamp(2.3rem,7vw,4.1rem)] leading-[1.12] text-cream">
                حوّل المذاكرة من تراكم.. لـ <span className="text-lime">خطوات صغيرة</span>
              </h1>
              <p className="mt-4 max-w-2xl text-[14.5px] leading-[2] text-cream/90 sm:text-[16px]">
                اختار مادة، افهم فكرة واحدة، شوف مثال، طبّق بإيدك، وبعدها علّم إنك خلّصت. مفيش سباق —
                كل درس خطوة لقدّام.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href="#study-paths"
                  className="press-pop inline-flex min-h-[48px] items-center gap-2 rounded-full border-[3px] border-ink bg-lime px-5 text-[14px] font-extrabold text-ink shadow-pop-sm"
                >
                  اختار مسار مذاكرتك
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </a>
                <ButtonLink href="/board" variant="ghost" size="md" className="border-cream/40 text-cream hover:border-cream hover:bg-cream/10">
                  افتح لوحة الشروحات
                </ButtonLink>
              </div>
            </div>

            <div className="relative rounded-card border-2 border-cream/35 bg-cream/[0.06] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[12px] font-extrabold text-lime">تقدمك في المسارات</p>
                  <p className="mt-1 font-lalezar text-[32px] leading-none text-cream">
                    {totalDone.toLocaleString("en-US")} <span className="text-[16px] text-cream/75">من {totalUnits.toLocaleString("en-US")} محطة</span>
                  </p>
                </div>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[16px] border-2 border-ink bg-cobalt text-lime shadow-pop-sm">
                  <Target className="h-6 w-6" aria-hidden="true" />
                </span>
              </div>
              <div
                className="mt-5 h-3 overflow-hidden rounded-full border-2 border-cream/40 bg-ink"
                role="progressbar"
                aria-label="التقدم في مسارات التعلّم"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={overallProgress}
              >
                <div className="h-full rounded-full bg-lime transition-[width] duration-500" style={{ width: `${overallProgress}%` }} />
              </div>
              <p className="mt-2 text-[12px] font-bold text-cream/80" aria-live="polite">
                {overallProgress === 0 ? "لسه البداية.. اختار أول محطة" : `أنجزت ${overallProgress.toLocaleString("en-US")}٪ من كل المحطات`}
              </p>
              <p className="mt-4 flex items-center gap-2 border-t border-dashed border-cream/30 pt-3 text-[11.5px] font-bold text-cream/70">
                <Check className="h-4 w-4 shrink-0 text-lime" aria-hidden="true" />
                تقدمك بيتحفظ على الجهاز ده، من غير ما يضيع مع تحديث الصفحة.
              </p>
            </div>
          </div>
        </section>

        {/* خطة اليوم: خيارات صغيرة، لا تخلط مع الدروس */}
        <section className="mt-7 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="rounded-card border-[3px] border-ink bg-paper p-5 shadow-pop sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-extrabold text-cobalt">خطة بسيطة لليوم</p>
                <h2 className="mt-1 font-lalezar text-[23px] text-ink">ثلاث خطوات.. وبعدها خُد بريك</h2>
              </div>
              <span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-[12px] font-extrabold text-ink" aria-live="polite">
                {dailyDone.size.toLocaleString("en-US")} / {todayTasks.length.toLocaleString("en-US")} خطوات · 25 دقيقة
              </span>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {todayTasks.map((task, i) => {
                const Icon = getIcon(task.icon);
                const isDone = dailyDone.has(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleDaily(task.id)}
                    aria-pressed={isDone}
                    className={cn(
                      "press-pop flex min-h-[64px] w-full items-center gap-2.5 rounded-btn border-2 p-3 text-right",
                      isDone ? "border-ink bg-lime/35" : "border-ink/15 bg-cream",
                    )}
                  >
                    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-[12px] border-2 border-ink", isDone ? "bg-ink text-lime" : i === 0 ? "bg-lime text-ink" : i === 1 ? "bg-tangerine text-ink" : "bg-cobalt text-cream")}>
                      {isDone ? <Check className="h-4.5 w-4.5" aria-hidden="true" /> : <Icon className="h-4.5 w-4.5" aria-hidden="true" />}
                    </span>
                    <span className="text-[12.5px] font-extrabold leading-relaxed text-ink">{task.label}</span>
                    <span className="mr-auto text-[10px] font-extrabold text-ink/62">{isDone ? "تم" : "علّمها"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-card border-[3px] border-ink bg-butter p-5 shadow-pop sm:p-6">
            <p className="text-[12px] font-extrabold text-ink/62">خطة مناسبة لـ</p>
            <div className="mt-2">
              <PopSelect
                sheetTitle="اختار صفك الدراسي"
                value={grade}
                onChange={setGrade}
                icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
                options={GRADE_ITEMS.map((item) => ({
                  value: item.value,
                  label: item.label,
                  description: item.hint,
                  badge: item.badge,
                }))}
              />
            </div>
            <p className="mt-2 text-[11.5px] font-semibold leading-relaxed text-ink/70">
              اختار صفك عشان تفضل خطتك مضبوطة. ترتيب الوحدات مساعد للمذاكرة، والمنهج الرسمي هو المرجع الأساسي.
            </p>
          </div>
        </section>

        {/* الفلاتر والمسارات */}
        <section id="study-paths" className="mt-14 scroll-mt-28">
          <SectionHeading
            kicker="مسارات حسب المادة"
            title="ابدأ من مادة واحدة، مش من كل حاجة مرة واحدة"
            body="كل مسار معمول من أربع محطات قصيرة: فهم، شرح، تطبيق، ومراجعة. افتح المسار وعدّل التقدم وقت ما تخلص."
            tone="vermilion"
          />

          <div className="mt-6 rounded-card border-[3px] border-ink bg-butter p-3.5 shadow-pop-sm sm:p-4">
            <label className="relative block">
              <span className="sr-only">ابحث عن مادة</span>
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/62" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="اكتب اسم المادة أو المسار…"
                className="min-h-[46px] w-full rounded-btn border-2 border-ink bg-paper pr-11 pl-3.5 text-[16px] font-semibold sm:text-[14px] text-ink outline-none placeholder:text-ink/62 focus:border-cobalt"
              />
            </label>
            <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="فلترة حسب الشعبة">
              {BRANCHES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setBranch(item)}
                  aria-pressed={branch === item}
                  className={cn(
                    "press-pop min-h-[38px] rounded-full border-2 border-ink px-4 text-[12px] font-extrabold shadow-pop-sm",
                    branch === item ? "bg-ink text-lime" : "bg-paper text-ink hover:bg-cream",
                  )}
                >
                  {item}
                </button>
              ))}
              <span className="mr-auto text-[12px] font-extrabold text-ink/62" aria-live="polite">
                {filteredPaths.length.toLocaleString("en-US")} مسار
              </span>
            </div>
          </div>

          {filteredPaths.length > 0 ? (
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {filteredPaths.map((path, i) => {
                const Icon = getIcon(path.icon);
                const skin = SKIN[path.tone];
                const progress = pathProgress(path.id, [...completed]);
                const open = expandedPath === path.id;
                return (
                  <Reveal key={path.id} delay={Math.min(i * 0.035, 0.2)} duration={0.54}>
                    <article className={cn("overflow-hidden rounded-card border-[3px] border-ink shadow-pop", skin.box)}>
                      <div className="p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                          <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-[16px] border-2 border-ink shadow-pop-sm", skin.icon)}>
                            <Icon className="h-6 w-6" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full border-2 border-current px-2.5 py-0.5 text-[10.5px] font-extrabold">{path.branch}</span>
                              <span className="rounded-full border-2 border-current px-2.5 py-0.5 text-[10.5px] font-extrabold">{grade}</span>
                            </div>
                            <h3 className="mt-2 font-lalezar text-[19px] leading-snug sm:text-[21px]">{path.title}</h3>
                            <p className="mt-1 text-[12.5px] leading-relaxed opacity-80">{path.description}</p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 text-[11.5px] font-extrabold">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {path.units.reduce((sum, unit) => sum + unit.minutes, 0)} دقيقة تقريباً
                          </span>
                          <span>{path.units.filter((unit) => completed.has(`${path.id}:${unit.id}`)).length.toLocaleString("en-US")} / {path.units.length.toLocaleString("en-US")} محطات</span>
                        </div>
                        <div className="mt-2 h-2.5 overflow-hidden rounded-full border-2 border-ink bg-paper/40" role="progressbar" aria-label={`تقدم مسار ${path.subject}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
                          <div className={cn("h-full rounded-full transition-[width] duration-500", skin.bar)} style={{ width: `${progress}%` }} />
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => togglePath(path.id)}
                            aria-expanded={open}
                            aria-controls={`path-${path.id}`}
                            className={cn("press-pop inline-flex min-h-[42px] items-center gap-2 rounded-full border-2 border-ink px-4 text-[12.5px] font-extrabold shadow-pop-sm", path.tone === "cobalt" || path.tone === "ink" ? "bg-lime text-ink" : "bg-ink text-cream")}
                          >
                            {open ? "اقفل المحطات" : progress > 0 ? "كمّل المسار" : "افتح المحطات"}
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <Link
                            href={`/board?kind=lesson&subject=${encodeURIComponent(path.subject)}${grade ? `&grade=${encodeURIComponent(grade)}` : ""}`}
                            className="press-pop inline-flex min-h-[42px] items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 text-[12.5px] font-extrabold text-ink shadow-pop-sm"
                          >
                            شروحات المادة
                            <Play className="h-3.5 w-3.5 fill-vermilion text-vermilion" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>

                      {open ? (
                        <div id={`path-${path.id}`} className="border-t-2 border-dashed border-current/30 bg-paper p-4 text-ink sm:p-5">
                          <div className="mb-4 rounded-btn border-2 border-ink bg-lime p-3 text-ink">
                            <p className="flex items-center gap-2 text-[12.5px] font-extrabold">
                              <Sparkles className="h-4 w-4" aria-hidden="true" />
                              تريك مذاكرة من المنصة
                            </p>
                            <p className="mt-1 text-[12px] font-semibold leading-relaxed">{path.studyHint}</p>
                          </div>

                          <ol className="flex flex-col gap-2.5">
                            {path.units.map((unit, unitIndex) => {
                              const unitId = `${path.id}:${unit.id}`;
                              const done = completed.has(unitId);
                              const activity = ACTIVITIES.find((item) => item.label === unit.activity);
                              return (
                                <li key={unit.id} className={cn("rounded-btn border-2 p-3", done ? "border-ink bg-lime/35" : "border-ink/15 bg-cream")}>
                                  <div className="flex items-start gap-2.5">
                                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper font-lalezar text-[12px] text-ink">
                                      {done ? <Check className="h-4 w-4" aria-hidden="true" /> : (unitIndex + 1).toLocaleString("en-US")}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="font-lalezar text-[16px] leading-snug text-ink">{unit.title}</h4>
                                        {activity ? <span className={cn("rounded-full border border-ink px-2 py-0.5 text-[10px] font-extrabold", activity.tone)}>{activity.label}</span> : null}
                                        <span className="mr-auto inline-flex items-center gap-1 text-[10.5px] font-bold text-ink/62">
                                          <Clock className="h-3 w-3" aria-hidden="true" /> {unit.minutes} د
                                        </span>
                                      </div>
                                      <p className="mt-1 text-[12px] leading-[1.8] text-ink/75">{unit.objective}</p>
                                      <Link
                                        href={`/board?subject=${encodeURIComponent(path.subject)}&grade=${encodeURIComponent(grade)}`}
                                        className="mt-2 inline-flex min-h-[32px] items-center gap-1 text-[11.5px] font-extrabold text-cobalt underline decoration-cobalt/35 underline-offset-4 hover:decoration-cobalt"
                                      >
                                        شوف شرح أو اسأل زميل
                                        <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                                      </Link>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => toggleUnit(path.id, unit.id)}
                                      aria-pressed={done}
                                      className={cn("press-pop min-h-[34px] shrink-0 rounded-full border-2 border-ink px-2.5 text-[10.5px] font-extrabold", done ? "bg-ink text-lime" : "bg-paper text-ink")}
                                    >
                                      {done ? "اتعملت" : "علّمها"}
                                    </button>
                                  </div>
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                      ) : null}
                    </article>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-card border-[3px] border-dashed border-ink/35 bg-paper p-8 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-cobalt" aria-hidden="true" />
              <p className="mt-3 font-lalezar text-[20px] text-ink">مش لاقيين مسار بالكلمة دي</p>
              <button type="button" onClick={() => { setQuery(""); setBranch("الكل"); }} className="mt-3 rounded-full border-2 border-ink bg-lime px-4 py-2 text-[12px] font-extrabold text-ink">
                امسح البحث والفلاتر
              </button>
            </div>
          )}
        </section>

        {/* شروحات حقيقية من اللوحة */}
        <section className="mt-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              kicker="تعلّم من زميلك"
              title="شروحات يوتيوب منشورة على اللوحة"
              body="كل بطاقة فيها شرح وملاحظات الطالب اللي نشره. افتح الشرح أو اسأل صاحبه لو في نقطة واقفة معاك."
              tone="cobalt"
            />
            <ButtonLink href="/board?kind=lesson" variant="paper" size="sm" className="shrink-0">
              كل الشروحات
            </ButtonLink>
          </div>

          {visibleLessons.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleLessons.map((lesson, i) => (
                <Reveal key={lesson.id} delay={Math.min(i * 0.04, 0.16)} duration={0.52}>
                  <article className="hard-lift flex h-full flex-col gap-3 rounded-card border-[3px] border-ink bg-paper p-4 shadow-pop">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-[11px] font-extrabold text-ink">{lesson.subject}</span>
                      <span className="mr-auto text-[11px] font-bold text-ink/62">{timeAgoAr(lesson.createdAt)}</span>
                    </div>
                    <h3 className="font-lalezar text-[18px] leading-snug text-ink">{lesson.title}</h3>
                    <p className="line-clamp-3 text-[12.5px] leading-[1.9] text-ink/75">{lesson.body}</p>
                    <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-dashed border-ink/20 pt-3">
                      <span className="min-w-0 truncate text-[11.5px] font-extrabold text-ink/62">
                        {lesson.author.name} · {lesson.grade ?? lesson.author.grade}
                      </span>
                      <Link
                        href={`/board?kind=lesson&subject=${encodeURIComponent(lesson.subject)}&grade=${encodeURIComponent(grade)}`}
                        className="press-pop inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-cobalt px-3 text-[11px] font-extrabold text-cream shadow-pop-sm"
                      >
                        <Play className="h-3 w-3 fill-lime text-lime" aria-hidden="true" />
                        افتح الشرح
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-card border-2 border-dashed border-ink/30 bg-paper p-6 text-center text-[13px] font-bold text-ink/70">
              لسه مفيش شروحات في اللوحة. كن أول طالب يشارك شرحاً مفيداً.
            </div>
          )}
        </section>

        {/* كيف تذاكر بذكاء */}
        <section className="mt-14 grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="rounded-card border-[3px] border-ink bg-butter p-5 shadow-pop sm:p-6">
            <h2 className="font-lalezar text-[22px] text-ink">طريقة بسيطة تثبّت المعلومة</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              {[
                { title: "اقرأ الفكرة", body: "افهم السؤال قبل ما تحفظ الإجابة.", tone: "bg-cobalt text-cream" },
                { title: "اقفل المصدر", body: "استرجع المعلومة من دماغك.", tone: "bg-lime text-ink" },
                { title: "طبّق", body: "حل سؤال من غير ما تبص للحل.", tone: "bg-tangerine text-ink" },
                { title: "اشرحها", body: "قولها لزميلك بكلامك إنت.", tone: "bg-vermilion text-ink" },
              ].map((step, i) => (
                <div key={step.title} className="rounded-btn border-2 border-ink bg-paper p-3">
                  <span className={cn("grid h-7 w-7 place-items-center rounded-full border-2 border-ink font-lalezar text-[12px]", step.tone)}>{(i + 1).toLocaleString("en-US")}</span>
                  <h3 className="mt-2 font-lalezar text-[15px] text-ink">{step.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-ink/70">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-center rounded-card border-[3px] border-ink bg-cobalt p-5 text-cream shadow-pop sm:p-6">
            <CircleCheck className="h-8 w-8 text-lime" aria-hidden="true" />
            <p className="mt-2 max-w-xs font-lalezar text-[20px] leading-snug">متخليش يوم يعدّي من غير سؤال واحد</p>
            <p className="mt-2 text-[12px] font-semibold leading-relaxed text-cream/90">اسأل زمايلك، أو اختار طلباً مفتوحاً وساعد حد تاني.</p>
            <ButtonLink href="/board?kind=request" variant="lime" size="sm" className="mt-4">
              افتح طلبات المساعدة
              <ArrowLeft className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>
        </section>

        <p className="mx-auto mt-8 max-w-3xl text-center text-[11.5px] font-semibold leading-relaxed text-ink/62">
          المسارات دي أدوات لتنظيم المذاكرة ومشاركة المعرفة بين الطلاب، وليست بديلاً عن كتاب الوزارة أو شرح المدرس. راجع أهدافك وخطتك مع ولي أمرك أو مدرسك.
        </p>
      </div>
    </div>
  );
}

export default LearningHub;
