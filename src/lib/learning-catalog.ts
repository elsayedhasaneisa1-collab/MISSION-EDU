import type { Tone } from "@/lib/site-config";

/**
 * كتالوج المسارات التعليمية — «منهج مذاكرة» مرن، مش بديل للمدرس أو الكتاب.
 * ترتيب كل مسار: افهم → شوف مثال → طبّق → راجع، ويمكن تحديثه من هذا الملف.
 */

export type LearningBranch = "علمي" | "أدبي" | "مشترك";

export type LearningUnit = {
  id: string;
  title: string;
  objective: string;
  minutes: number;
  activity: "فهم" | "شرح" | "تطبيق" | "مراجعة";
};

export type LearningPath = {
  id: string;
  subject: string;
  branch: LearningBranch;
  icon: string;
  tone: Tone;
  title: string;
  description: string;
  studyHint: string;
  units: readonly LearningUnit[];
};

const fourSteps = (
  subject: string,
  examples: [string, string, string, string],
): readonly LearningUnit[] => [
  {
    id: "understand",
    title: `افهم الفكرة: ${examples[0]}`,
    objective: `اكتب تعريف الفكرة في سطر، وعلّم على النقاط اللي لسه محتاجة توضيح في ${subject}.`,
    minutes: 20,
    activity: "فهم",
  },
  {
    id: "watch",
    title: `شوف مثال محلول: ${examples[1]}`,
    objective: "تابع طريقة الحل خطوة بخطوة، ووقف الفيديو قبل الإجابة وجرب تتوقع الخطوة الجاية.",
    minutes: 20,
    activity: "شرح",
  },
  {
    id: "practice",
    title: `طبّق بإيدك: ${examples[2]}`,
    objective: "حل سؤال من الكتاب من غير ما تبص على الحل، وبعدها راجع أخطاءك واكتب سبب كل غلطة.",
    minutes: 25,
    activity: "تطبيق",
  },
  {
    id: "review",
    title: `راجع وثبّت: ${examples[3]}`,
    objective: "لخّص الدرس في ٣ نقاط، وجرّب تشرحه لزميلك أو تجاوب على طلب مساعدة موجود.",
    minutes: 15,
    activity: "مراجعة",
  },
];

export const LEARNING_PATHS: readonly LearningPath[] = [
  {
    id: "math-pure",
    subject: "رياضة بحتة",
    branch: "علمي",
    icon: "Compass",
    tone: "cobalt",
    title: "رياضة بحتة — افهمها خطوة خطوة",
    description: "ابدأ من معنى الفكرة، وبعدها انتقل للتطبيق من غير قفزات.",
    studyHint: "خلّي جنبك ورقة للمحاولات، وما تمسحش خطوات الحل الغلط.",
    units: fourSteps("الرياضة البحتة", ["المفهوم والرمز", "خطوات الحل", "مسألة بنفسك", "أهم القواعد"]),
  },
  {
    id: "physics",
    subject: "فيزياء",
    branch: "علمي",
    icon: "Zap",
    tone: "vermilion",
    title: "الفيزياء — من الفكرة للقانون",
    description: "اربط كل قانون بمعناه ووحداته قبل التعويض في المسألة.",
    studyHint: "ارسم الموقف وحدّد المعطيات والمطلوب قبل ما تستخدم الآلة.",
    units: fourSteps("الفيزياء", ["الظاهرة الفيزيائية", "القانون ووحداته", "مسألة متدرجة", "التحقق من الناتج"]),
  },
  {
    id: "chemistry",
    subject: "كيمياء",
    branch: "علمي",
    icon: "Flame",
    tone: "tangerine",
    title: "الكيمياء — افهم قبل ما تحفظ",
    description: "حوّل الرموز والمعادلات لخطوات سهلة تفتكرها وقت الامتحان.",
    studyHint: "اكتب سبب كل خطوة في المعادلة، مش الناتج بس.",
    units: fourSteps("الكيمياء", ["المصطلح الأساسي", "قراءة المعادلة", "مسألة تطبيقية", "قارن بين القواعد"]),
  },
  {
    id: "biology",
    subject: "أحياء",
    branch: "علمي",
    icon: "BookOpen",
    tone: "lime",
    title: "الأحياء — صورة كبيرة ثم تفاصيل",
    description: "ارسم العلاقة بين أجزاء الدرس، وبعدها راجع المصطلحات والوظائف.",
    studyHint: "حوّل كل عنوان لرسم بسيط أو سؤال «ليه؟».",
    units: fourSteps("الأحياء", ["الفكرة الرئيسية", "رسم أو دورة", "قارن بين المفاهيم", "استرجاع من الذاكرة"]),
  },
  {
    id: "arabic",
    subject: "لغة عربية",
    branch: "مشترك",
    icon: "NotebookPen",
    tone: "ink",
    title: "اللغة العربية — اقرأ وحلّل",
    description: "قسّم المذاكرة لقراءة وفهم، قاعدة، وبعدها تدريب على صيغة السؤال.",
    studyHint: "استشهد بجملة من النص قبل ما تكتب التحليل.",
    units: fourSteps("اللغة العربية", ["فكرة النص", "قاعدة لغوية", "سؤال من المنهج", "مراجعة الشواهد"]),
  },
  {
    id: "english",
    subject: "إنجليزي",
    branch: "مشترك",
    icon: "Megaphone",
    tone: "cobalt",
    title: "الإنجليزي — استخدام قبل حفظ",
    description: "اتعلّم المفردة في جملة، وطبّق القاعدة جوه سياق حقيقي.",
    studyHint: "اكتب جملة من عندك لكل كلمة جديدة.",
    units: fourSteps("الإنجليزي", ["المفردات في سياق", "قاعدة واحدة", "قطعة قصيرة", "إجابة كتابة"]),
  },
  {
    id: "history",
    subject: "تاريخ",
    branch: "أدبي",
    icon: "Clock",
    tone: "vermilion",
    title: "التاريخ — اربط الحدث بسبب ونتيجة",
    description: "بدل حفظ قائمة تواريخ، اعمل خطاً زمنياً واربط كل حدث بسياقه.",
    studyHint: "اسأل نفسك: إيه اللي حصل؟ ليه؟ وإيه النتيجة؟",
    units: fourSteps("التاريخ", ["السياق الزمني", "أسباب الحدث", "نتائج الحدث", "مقارنة الشخصيات"]),
  },
  {
    id: "geography",
    subject: "جغرافيا",
    branch: "أدبي",
    icon: "MapPin",
    tone: "lime",
    title: "الجغرافيا — من الخريطة للمعلومة",
    description: "استخدم خريطة صغيرة وجداول مقارنة عشان تربط الموقع بالظاهرة.",
    studyHint: "حدد مكان الظاهرة على الخريطة قبل ما تحفظ تفاصيلها.",
    units: fourSteps("الجغرافيا", ["قراءة الخريطة", "تحديد الظاهرة", "تفسير العوامل", "مقارنة الأقاليم"]),
  },
  {
    id: "philosophy",
    subject: "فلسفة ومنطق",
    branch: "أدبي",
    icon: "Lightbulb",
    tone: "tangerine",
    title: "الفلسفة والمنطق — اسأل وناقش",
    description: "رتّب المفاهيم والحجج، وميّز بين الرأي والدليل بمثال.",
    studyHint: "اكتب مثالاً من حياتك اليومية لكل مفهوم جديد.",
    units: fourSteps("الفلسفة والمنطق", ["المفهوم والسؤال", "الحجة والدليل", "مثال من عندك", "قارن بين الآراء"]),
  },
];

export const BRANCHES = ["الكل", "علمي", "أدبي", "مشترك"] as const;
export type BranchFilter = (typeof BRANCHES)[number];

export const GRADE_OPTIONS = ["أولى ثانوي", "تانية ثانوي", "تالتة ثانوي"] as const;

export function pathProgress(pathId: string, completed: string[]): number {
  const path = LEARNING_PATHS.find((item) => item.id === pathId);
  if (!path || path.units.length === 0) return 0;
  const done = path.units.filter((unit) => completed.includes(`${pathId}:${unit.id}`)).length;
  return Math.round((done / path.units.length) * 100);
}

export function totalLearningUnits(): number {
  return LEARNING_PATHS.reduce((sum, path) => sum + path.units.length, 0);
}
