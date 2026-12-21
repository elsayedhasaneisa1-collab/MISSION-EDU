import type { SocialId } from "@/components/brand/SocialIcon";

/* ============================================================
   ملف الإعدادات المركزي — كل النصوص والروابط بتتغيّر من هنا
   ============================================================ */

export type Tone = "cobalt" | "vermilion" | "lime" | "tangerine" | "ink" | "cream";

export type NavLink = { label: string; href: string };

export type FeatureItem = {
  icon: string;
  tone: Tone;
  title: string;
  body: string;
};

export type StepItem = { n: string; title: string; body: string; tone: Tone };

export type PricingPlan = {
  id: string;
  name: string;
  price: string;
  period: string;
  badge?: string;
  summary: string;
  perks: string[];
  cta: string;
  href: string;
  featured?: boolean;
  tone: Tone;
};

export type Testimonial = {
  name: string;
  role: string;
  quote: string;
  tone: Tone;
  tilt: string;
  rating: number;
};

export type Faq = { q: string; a: string };

export const siteConfig = {
  url: "https://mission-edu.example",
  brand: {
    name: "MISSION EDU",
    nameAr: "مِشِن إيدو",
    owner: "EL-sayed Hasan",
    ownerAr: "السيد حسن",
    tagline: "منصة تعليمية.. الطلاب بتفيد بعضها",
    description:
      "مِشِن إيدو منصة تعليمية مصرية لطلاب الثانوية العامة: اعمل حساب، انشر شرح يوتيوب بتفاصيله، أو اطلب مساعدة في درس واقف قدامك، وسيب زمايلك يساعدوك ويتفاعلوا معاك.",
    sealLabel: "MISSION EDU · نتعلّم مع بعض ·",
    sealCenter: "MISSION",
    founded: "2024",
  },

  contact: {
    phone: "+20 100 000 0000",
    phoneHref: "tel:+201000000000",
    whatsapp: "+20 100 000 0000",
    whatsappHref: "https://wa.me/201000000000",
    email: "hello@mission-edu.eg",
    emailHref: "mailto:hello@mission-edu.eg",
    address: "القاهرة — مصر",
    mapsHref: "https://maps.google.com/?q=Cairo,Egypt",
    hours: "يومياً من ٢ الضهر لـ ١٢ بالليل",
  },

  nav: {
    links: [
      { label: "المسارات الدراسية", href: "#learning" },
      { label: "طريقة المذاكرة", href: "/learn" },
      { label: "لوحة الطلاب", href: "/board" },
      { label: "الخدمات", href: "/#services" },
      { label: "المميزات", href: "#features" },
      { label: "آراء الطلاب", href: "#voices" },
    ] satisfies NavLink[],
    boardHref: "/board",
    ctaLabel: "اعمل حساب مجاناً",
  },

  hero: {
    eyebrow: "لطلاب الثانوية العامة في مصر",
    titleTop: "ذاكرها",
    titleAccent: "سوا",
    titleBottom: "وكل يوم خطوة",
    decorative: "افهم.. طبّق.. راجع.. وعلّم غيرك",
    body: "مِشِن إيدو مساحة تعليمية لطلاب الثانوية العامة. اختار مادة، ابدأ بمفهوم واحد، شوف شرح زميلك على يوتيوب، حل بإيدك، ولو وقفت اسأل المجتمع. تقدمك يبقى واضح بدل ما تفضل المذاكرة متراكمة.",
    primaryCta: { label: "اختار مسار مذاكرتك", href: "/learn" },
    secondaryCta: { label: "افتح لوحة الشروحات", href: "/board?kind=lesson" },
    tertiaryCta: { label: "ازاي بنتعلم سوا؟", href: "#how" },
    trustNote: "ابدأ بمادة واحدة — وتقدمك في المسارات بيتحفظ على جهازك",
    stats: [
      { value: "12K+", label: "طالب مشترك" },
      { value: "3.4K", label: "فيديو شرح" },
      { value: "9.4K", label: "طلب اتحل" },
      { value: "٢٤/٧", label: "مساعدة الزمايل" },
    ],
    floatingCards: [
      { title: "شرح تفاضل", meta: "١٢ دقيقة · رياضة بحتة", tone: "vermilion" as Tone },
      { title: "مين يشرح لي النيوتن؟", meta: "طلب مساعدة · فيزياء", tone: "lime" as Tone },
    ],
  },

  marquee: {
    items: [
      "رياضة بحتة",
      "فيزياء",
      "كيمياء",
      "أحياء",
      "لغة عربية",
      "إنجليزي",
      "تاريخ",
      "جغرافيا",
      "فلسفة ومنطق",
      "علم نفس",
      "رياضة تطبيقية",
      "جبر وهندسة فراغية",
      "إحصاء",
      "لغة فرنسية",
      "تربية وطنية",
      "جيولوجيا",
    ],
    separator: "MISSION EDU",
  },

  services: {
    heading: "إيه اللي بنعمله بالظبط؟",
    kicker: "الخدمات",
    body: "المنصة اتبنت على فكرة واحدة: الطالب بيفهم من الطالب أسرع. دي الأقسام الأساسية اللي هتشتغل بيها من أول يوم.",
    items: [
      {
        icon: "User",
        tone: "cobalt" as Tone,
        title: "حساب شخصي لكل طالب",
        body: "سجّل باسمك والصف والمدرسة، واختار أفاتار ولون، ويبقى ليك بروفايل فيه كل شروحاتك وطلباتك وتفاعلاتك في مكان واحد.",
      },
      {
        icon: "Video",
        tone: "vermilion" as Tone,
        title: "انشر فيديو يوتيوب بتفاصيله",
        body: "حط رابط الفيديو، اكتب عنوان وشرح وملخص وأهم النقاط، واختار المادة والدرس. المنصة بتحوّل الرابط لمشغّل جوه البطاقة على طول.",
      },
      {
        icon: "CircleHelp",
        tone: "lime" as Tone,
        title: "اطلب مساعدة في درس واقف قدامك",
        body: "اكتب «مش فاهم قاعدة كذا» وحدد المادة والصف، والطلب يظهر لكل الطلاب، وأي حد يقدر يرد بشرح أو رابط فيديو أو حل مسألة.",
      },
      {
        icon: "MessageCircle",
        tone: "tangerine" as Tone,
        title: "تفاعل وردود ومناقشات",
        body: "إعجاب، حفظ، تعليق، رد على رد، ووسم «إجابة مفيدة». كل تفاعل بيظهر لصاحب المنشور وبيزوّد نقاطه على اللوحة.",
      },
      {
        icon: "Search",
        tone: "ink" as Tone,
        title: "فلترة وبحث بالمادة والدرس",
        body: "دوّر على أي شرح بالكلمة المفتاحية، أو فلتر بالمادة ونوع المنشور (شرح / طلب مساعدة / محلول) عشان توصل للي إنت عايزه في ثواني.",
      },
      {
        icon: "Trophy",
        tone: "cobalt" as Tone,
        title: "نقاط وشارات وتحفيز",
        body: "كل مساعدة بتقدمها بتاكّل نقاط: شارة «شارح معتمد»، «منقذ الأسبوع»، و«أعلى مساهم»، ولوحة شرف أسبوعية لأشطر المساعدين.",
      },
    ] satisfies FeatureItem[],
  },

  how: {
    heading: "من التسجيل لحد ما تفهم",
    kicker: "إزاي بنشتغل",
    body: "أربع خطوات بس، وأنت جوه الشبكة. الرحلة كلها بتحصل على اللوحة، من غير تعقيد ولا استمارات طويلة.",
    steps: [
      {
        n: "٠١",
        title: "اعمل حسابك",
        body: "اسمك، اسم المستخدم، الصف، والمادة اللي بتحب تشرحها. أقل من دقيقة.",
        tone: "cobalt" as Tone,
      },
      {
        n: "٠٢",
        title: "انشر أو اطلب",
        body: "عندك شرح؟ انشر الفيديو. عندك مشكلة؟ اكتب طلب مساعدة بتفاصيله.",
        tone: "vermilion" as Tone,
      },
      {
        n: "٠٣",
        title: "الزمايل يتفاعلوا",
        body: "ردود، إجابات، فيديوهات إضافية، وإعجابات توصلك فوراً.",
        tone: "tangerine" as Tone,
      },
      {
        n: "٠٤",
        title: "اقفل الدرس واكسب نقاط",
        body: "علّم الطلب «اتحل»، وخد نقاطك وشاراتك على اللوحة الأسبوعية.",
        tone: "lime" as Tone,
      },
    ] satisfies StepItem[],
  },

  beams: {
    heading: "شبكة واحدة.. كل حاجة متوصّلة",
    kicker: "النظام",
    body: "المنصة مش أقسام متفرقة، دي شبكة واحدة: الحساب في النص، وحوله كل الأدوات اللي بتخدمك في المذاكرة.",
    nodes: [
      { icon: "Video", label: "شروحات", tone: "cobalt" as Tone },
      { icon: "CircleHelp", label: "طلبات مساعدة", tone: "vermilion" as Tone },
      { icon: "MessageCircle", label: "ردود", tone: "lime" as Tone },
      { icon: "Search", label: "بحث وفلترة", tone: "tangerine" as Tone },
      { icon: "Trophy", label: "نقاط وشارات", tone: "cobalt" as Tone },
      { icon: "Bell", label: "تنبيهات", tone: "vermilion" as Tone },
    ],
  },

  features: {
    heading: "مميزات تخلّي المذاكرة أخف",
    kicker: "المميزات",
    body: "تفاصيل صغيرة عملناها عشان إنت: سرعة، وضوح، وتحفيز مستمر.",
    items: [
      {
        icon: "Zap",
        tone: "lime" as Tone,
        title: "ابدأ بوقت صغير",
        body: "مش لازم تذاكر ساعات متواصلة. اختار محطة واحدة قصيرة، وخد بريك قبل اللي بعدها.",
      },
      {
        icon: "Shield",
        tone: "cobalt" as Tone,
        title: "محتوى متابع ومراجع",
        body: "أي شرح بيتبلّغ عنه بيتراجع، والمستخدم المتكرر للمخالفة بيتوقف حسابه.",
      },
      {
        icon: "Layers",
        tone: "vermilion" as Tone,
        title: "منهج مقسّم بالدرس",
        body: "كل مادة متقسمة لأبواب ودروس، فتلاقي شرح «الوحدة التالتة» من غير ما تقلب في ٣٠٠ منشور.",
      },
      {
        icon: "Timer",
        tone: "tangerine" as Tone,
        title: "ملخصات سريعة",
        body: "ممكن تكتب «أهم ٥ نقاط» تحت الفيديو، فتذاكر من الملخص قبل ما تفتح الفيديو.",
      },
      {
        icon: "HandHeart",
        tone: "lime" as Tone,
        title: "مساعدة من غير إحراج",
        body: "تقدر تطلب باسمك أو تفضل خصوصية أكتر في الطلبات الحساسة، ومن غير أي تنمّر.",
      },
      {
        icon: "TrendingUp",
        tone: "cobalt" as Tone,
        title: "تقرير تقدم أسبوعي",
        body: "كل أسبوع تشوف: كام درس ذاكرته، كام طلب حلّيته، وكام نقطة كسبتها.",
      },
    ] satisfies FeatureItem[],
  },

  subjects: {
    heading: "كل مواد الثانوية العامة",
    kicker: "المواد",
    body: "المنصة بتغطي المواد الأساسية للشعبتين العلمية والأدبية، وبتكبر كل أسبوع بمساهمات الطلاب.",
    list: [
      { name: "رياضة بحتة", tone: "cobalt" as Tone, count: 480, icon: "Compass" },
      { name: "فيزياء", tone: "vermilion" as Tone, count: 412, icon: "Zap" },
      { name: "كيمياء", tone: "lime" as Tone, count: 388, icon: "Layers" },
      { name: "أحياء", tone: "tangerine" as Tone, count: 356, icon: "BookOpen" },
      { name: "لغة عربية", tone: "ink" as Tone, count: 501, icon: "NotebookPen" },
      { name: "إنجليزي", tone: "cobalt" as Tone, count: 444, icon: "Megaphone" },
      { name: "تاريخ", tone: "vermilion" as Tone, count: 298, icon: "Clock" },
      { name: "فلسفة ومنطق", tone: "lime" as Tone, count: 233, icon: "Lightbulb" },
    ],
  },

  stats: {
    heading: "خطة مذاكرة خفيفة وواضحة",
    kicker: "منهج التعلّم",
    items: [
      { value: 4, suffix: " محطات", label: "افهم، شاهد، طبّق، راجع", tone: "cobalt" as Tone },
      { value: 25, suffix: " دقيقة", label: "جلسة بداية مقترحة", tone: "vermilion" as Tone },
      { value: 3, suffix: " طرق", label: "شرح وتطبيق ومشاركة", tone: "lime" as Tone },
      { value: 0, suffix: " جنيه", label: "ابدأ المسار التعليمي", tone: "tangerine" as Tone },
    ],
  },

  voices: {
    heading: "الطلاب بيقولوا إيه؟",
    kicker: "آراء الطلاب",
    body: "كلام حقيقي من طلاب استخدموا اللوحة في سنة الثانوية.",
    items: [
      {
        name: "مريم عبدالله",
        role: "٣ ثانوي — علمي علوم",
        quote:
          "كنت بضيع ساعتين أدور على شرح للأحياء. دلوقتي بكتب الطلب، وفي خلال نص ساعة ألاقي تلات شروحات من زمايلي، واحد منهم بقى المفضل عندي.",
        tone: "lime" as Tone,
        tilt: "tilt-a",
        rating: 5,
      },
      {
        name: "يوسف حمدي",
        role: "٣ ثانوي — علمي رياضة",
        quote:
          "نشرت شرح للتكامل، ووصل لـ ٢٠٠٠ مشاهدة من الطلاب. الإحساس إنك بتساعد حد وبتفهمه حاجة مبيتوصفش، وده خلاني أفهم المادة أكتر.",
        tone: "cobalt" as Tone,
        tilt: "tilt-b",
        rating: 5,
      },
      {
        name: "سلمى فتحي",
        role: "٢ ثانوي — أدبي",
        quote:
          "أحلى حاجة إن محدش بيبصّ لك إنك مش فاهم. بتكتب «أنا تايهة في التاريخ» وتلاقي عشرة ردود بجدول ملخص ومذاكرة مشتركة.",
        tone: "vermilion" as Tone,
        tilt: "tilt-c",
        rating: 5,
      },
      {
        name: "كريم الشربيني",
        role: "٣ ثانوي — علمي علوم",
        quote:
          "النقاط والشارات دي لعبة نفسية حلوة. أنا بذاكر عشان أوصل لشارة «شارح معتمد»، وفي الآخر لقيت نفسي فاهم الكيمياء.",
        tone: "tangerine" as Tone,
        tilt: "tilt-a",
        rating: 4,
      },
    ] satisfies Testimonial[],
  },

  pricing: {
    heading: "خطط بسيطة وواضحة",
    kicker: "الأسعار",
    body: "الأساسي مجاني للأبد. لو عايز أدوات زيادة للدراسة أو للمجموعات، اختار اللي يناسبك.",
    plans: [
      {
        id: "free",
        name: "الحساب الأساسي",
        price: "٠",
        period: "جنيه / للأبد",
        summary: "لأي طالب عايز يتعلم ويساعد من غير أي تكلفة.",
        perks: [
          "حساب شخصي وبروفايل كامل",
          "نشر فيديوهات يوتيوب بلا حدود",
          "طلب مساعدة وتفاعل مع الزمايل",
          "بحث وفلترة بالمادة",
          "نقاط وشارات أساسية",
        ],
        cta: "ابدأ مجاناً",
        href: "/board?mode=join",
        tone: "cream" as Tone,
      },
      {
        id: "plus",
        name: "مِشِن بلس",
        price: "٤٩",
        period: "جنيه / الشهر",
        badge: "الأكثر طلباً",
        summary: "للطالب اللي عايز تنظيم أعلى ومتابعة يومية.",
        perks: [
          "كل مميزات الحساب الأساسي",
          "جدول مذاكرة أسبوعي تلقائي",
          "تقرير تقدم مفصّل بالأرقام",
          "حفظ غير محدود + مجلدات خاصة",
          "أولوية في ظهور طلباتك",
          "شارة «طالب بلس» على البروفايل",
        ],
        cta: "اشترك في بلس",
        href: "/board?mode=join&plan=plus",
        featured: true,
        tone: "cobalt" as Tone,
      },
      {
        id: "group",
        name: "مجموعة دراسة",
        price: "١٤٩",
        period: "جنيه / الشهر",
        summary: "للمجموعات والفصول الدراسية (حتى ٣٠ طالب).",
        perks: [
          "غرفة خاصة للمجموعة",
          "لوحة مهام ومتابعة تسليم",
          "تثبيت الشروحات المهمة",
          "إحصائيات للمعلم أو قائد المجموعة",
          "دعم فني على واتساب",
        ],
        cta: "كلّمنا للمجموعات",
        href: "#contact",
        tone: "vermilion" as Tone,
      },
    ] satisfies PricingPlan[],
    note: "الأسعار بالجنيه المصري وتشمل ضريبة القيمة المضافة. تقدر تلغي في أي وقت من إعدادات الحساب.",
  },

  faq: {
    heading: "أسئلة بتتسأل كتير",
    kicker: "س و ج",
    items: [
      {
        q: "المنصة دي لمين بالظبط؟",
        a: "لطلاب الثانوية العامة في مصر (أولى وتانية وتالتة)، بشعبتيها العلمية والأدبية. لو إنت في سنة تانية تقدر تنشر وتطلب عادي، والمحتوى بيتفلتر حسب الصف.",
      },
      {
        q: "لازم أرفع فيديو من عندي؟",
        a: "لأ. إنت بتحط رابط فيديو يوتيوب موجود (بتاعك أو بتاع أي مصدر موثوق)، وتكتب عليه تفاصيلك: العنوان، الملخص، أهم النقاط، والصفحة في الكتاب.",
      },
      {
        q: "إيه الفرق بين «شرح» و«طلب مساعدة»؟",
        a: "الشرح: إنت بتدي حاجة لغيرك (فيديو + تفاصيل). طلب المساعدة: إنت بتطلب حاجة من غيرك (سؤال أو درس مش فاهمه)، والطلاب يردوا عليك أو يقفلوا الطلب بعد ما تفهم.",
      },
      {
        q: "هل المحتوى متراقب؟",
        a: "أيوة. فيه إبلاغ على كل منشور، ومراجعة دورية، وأي محتوى مسيء أو خارج المنهج بيتشال وصاحبه بيتحذر أو بيتوقف.",
      },
      {
        q: "أنا خايف أظهر باسمي، فيه حل؟",
        a: "تقدر تستخدم اسم مستخدم (Handle) من غير اسمك الحقيقي، وتطلب المساعدة بتفاصيل من غير ما تذكر مدرستك أو منطقتك.",
      },
      {
        q: "النقاط والشارات دي ليها فايدة؟",
        a: "النقاط بتحدد ترتيبك في لوحة الشرف الأسبوعية، وأعلى المساعدين بياخدوا شارات معتمدة بتظهر جنب اسمهم، وده بيخلي الطلاب تثق في شرحك أكتر.",
      },
    ] satisfies Faq[],
  },

  cta: {
    heading: "يلا.. افتح حسابك وابدأ",
    body: "في أقل من دقيقة هتكون جوه اللوحة: تنشر أول شرح، أو تكتب أول طلب مساعدة، وتشوف الزمايل بيتفاعلوا معاك.",
    primary: { label: "اعمل حساب مجاناً", href: "/board?mode=join" },
    secondary: { label: "تصفح الشروحات", href: "/board" },
    seal: "مجاني للأبد",
  },

  socials: [
    { id: "whatsapp" as SocialId, href: "https://wa.me/201000000000", label: "واتساب" },
    {
      id: "facebook" as SocialId,
      href: "https://facebook.com/missionedu",
      label: "فيسبوك",
    },
    {
      id: "instagram" as SocialId,
      href: "https://instagram.com/missionedu",
      label: "إنستجرام",
    },
    { id: "tiktok" as SocialId, href: "https://tiktok.com/@missionedu", label: "تيك توك" },
    {
      id: "youtube" as SocialId,
      href: "https://youtube.com/@missionedu",
      label: "يوتيوب",
    },
    { id: "googlemaps" as SocialId, href: "https://maps.google.com/?q=Cairo,Egypt", label: "موقعنا" },
  ],

  footer: {
    about:
      "مِشِن إيدو منصة تعليمية مصرية بتجمع طلاب الثانوية العامة في شبكة واحدة: واحد يشرح، واحد يطلب، وكلهم بيتقدموا مع بعض.",
    columns: [
      {
        title: "المنصة",
        links: [
          { label: "لوحة الطلاب", href: "/board" },
          { label: "الشروحات", href: "/board?kind=lesson" },
          { label: "طلبات المساعدة", href: "/board?kind=request" },
          { label: "انشئ حساب", href: "/register" },
        ],
      },
      {
        title: "الموقع",
        links: [
          { label: "الخدمات", href: "/#services" },
          { label: "إزاي بنشتغل", href: "/#how" },
          { label: "المسارات الدراسية", href: "/learn" },
          { label: "الهوية البصرية", href: "/#preview" },
        ],
      },
      {
        title: "المواد",
        links: [
          { label: "رياضة بحتة", href: "/board?subject=رياضة%20بحتة" },
          { label: "فيزياء", href: "/board?subject=فيزياء" },
          { label: "كيمياء", href: "/board?subject=كيمياء" },
          { label: "لغة عربية", href: "/board?subject=لغة%20عربية" },
        ],
      },
    ],
    legal: [
      { label: "سياسة الخصوصية", href: "/privacy" },
      { label: "شروط الاستخدام", href: "/terms" },
      { label: "قواعد النشر", href: "/rules" },
    ],
    rights: "كل الحقوق محفوظة",
  },

  preview: {
    kicker: "الهوية البصرية",
    heading: "استايل جايد — Neo-Bodega Editorial Pop",
    body: "ده Preview حي للألوان والخطوط والأيقونات. كل أيقونات الواجهة والسوشيال ملفات PNG محلية شفافة؛ الشعار والرسوم التوضيحية فقط Inline SVG.",
  },

  board: {
    heading: "لوحة الطلاب",
    body: "الشروحات وطلبات المساعدة الحقيقية المنشورة على المنصة. سجّل عشان تنشر وتتفاعل.",
  },
} as const;

export type SiteConfig = typeof siteConfig;
