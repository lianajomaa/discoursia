/**
 * ARABIC COURSE CONTENT: FIRST DRAFT
 * ---------------------------------------------------------------------------
 * The Arabic for every student-readable text in src/data/courses.js and
 * src/data/plans.js, matched by the same keys (slug, "arw-m1", "arw-l1" …).
 *
 * This is a first draft for Jana to review before launch
 * (see docs/arabic-review.md). It feeds supabase/updates/006-arabic-content.sql
 * through `node scripts/build-arabic.mjs`, which only fills Arabic fields
 * that are still empty, so corrections made in the admin are never lost.
 *
 * Rules: arrays keep the same length and order as the English (quiz options
 * especially, so the correct answer stays right). Empty English → ''.
 * Terminology: prompt = أمر (plural أوامر), prompt engineering = هندسة الأوامر.
 * ---------------------------------------------------------------------------
 */

const certificate = {
  title: 'شهادة إتمام',
  description: 'تُمنح بعد إتمام جميع الدروس والتمارين المطلوبة والتقييم النهائي.',
}

const emptyLesson = (title, extra = {}) => ({
  title,
  intro: '',
  objectives: [],
  takeaways: [],
  ...extra,
})

const knowledgeCheck = { title: 'اختبار قصير', description: '', questions: [] }

const emptyExercise = (title) => ({
  title,
  scenario: '',
  task: '',
  modelAnswer: '',
  keyConsiderations: [],
})

export const arabic = {
  /* ---------------- audience paths ---------------- */
  paths: {
    students: {
      label: 'طلاب الجامعات',
      tagline: 'مهارات أكاديمية ومهنية أقوى.',
      description:
        'طوّر مهارات عملية في البحث والتواصل تدعم مسيرتك الجامعية وتهيّئك لسوق العمل.',
      cta: 'استكشف دورات الطلاب',
      heroTitle: 'مهارات جامعية تتجاوز حدود القاعة الدراسية.',
      heroSubtitle: 'اكتسب مهارات أكاديمية ومهنية عملية من خلال دورات مركّزة تتعلّمها بالوتيرة التي تناسبك.',
    },
    professionals: {
      label: 'المهنيون',
      tagline: 'مهارات عملية لبيئة العمل الحديثة.',
      description:
        'تعلّم كيف تستخدم الذكاء الاصطناعي بفاعلية أكبر وتتواصل بوضوح أكبر، من خلال تعلّم عملي ومركّز.',
      cta: 'استكشف دورات المهنيين',
      heroTitle: 'مهارات عملية لبيئة العمل الحديثة.',
      heroSubtitle:
        'تعلّم كيف تتواصل بفاعلية أكبر وتستخدم الذكاء الاصطناعي بذكاء استراتيجي، من خلال تعلّم عملي ومركّز.',
    },
  },

  /* ---------------- universities and organisations ---------------- */
  institutions: {
    title: 'للجامعات والمؤسسات',
    description:
      'باقات للشركات، وشراكات مع الجامعات، وتدريب للموظفين، بأسعار تناسب فريقك.',
    features: ['باقات الشركات', 'الجامعات', 'الشركاء التعليميون', 'تدريب الموظفين'],
    cta: 'تواصل معنا',
  },

  /* ---------------- plans ---------------- */
  plans: {
    free: {
      name: 'المجانية',
      tagline: 'جرّب المنصة قبل أن تلتزم.',
      features: ['دروس مختارة', 'مصادر أساسية', 'معاينة الدورات'],
      notIncluded: ['الشهادات', 'مكتبة الدورات كاملة'],
      cta: 'ابدأ مجانًا',
      badge: '',
    },
    'basic-student': {
      name: 'الأساسية للطلاب',
      tagline: 'وصول كامل إلى الدورة الأساسية.',
      features: [
        'دورة واحدة كاملة',
        'مهارات الذكاء الاصطناعي والبحث',
        'أوراق عمل واختبارات قصيرة',
        'شهادة إتمام',
      ],
      notIncluded: ['مكتبة الدورات كاملة'],
      cta: 'اختر الأساسية',
      badge: '',
    },
    'pro-student': {
      name: 'الاحترافية للطلاب',
      tagline: 'كل ما تحتاجه في المسارين معًا.',
      features: [
        'كل ما في الباقة الأساسية',
        'دورة هندسة الأوامر',
        'وحدات في مهارات التواصل',
        'قوالب قابلة للتنزيل',
        'شهادة في كل دورة',
      ],
      notIncluded: [],
      cta: 'اختر الاحترافية',
      badge: 'الأفضل قيمة',
    },
    'premium-student': {
      name: 'المميزة للطلاب',
      tagline: 'المكتبة كاملة، وكل جديد فور صدوره.',
      features: [
        'كل ما في الباقة الاحترافية',
        'مسارات تعلّم متقدمة',
        'مكتبة الدورات كاملة',
        'مصادر حصرية',
        'الدورات الجديدة فور صدورها',
      ],
      notIncluded: [],
      cta: 'اختر المميزة',
      badge: '',
    },
  },

  /* ---------------- courses ---------------- */
  courses: {
    /* ============ COURSE 1: UNIVERSITY STUDENTS ============ */
    'academic-research-writing': {
      title: 'أساسيات البحث والكتابة الأكاديمية',
      subtitle: '',
      description: 'ابنِ الأسس التي تحتاجها لتخوض البحث والكتابة الأكاديمية بثقة.',
      longDescription: '',
      level: 'مبتدئ',
      duration: 'نحو 3 ساعات',
      outcomes: [
        'اختيار موضوع بحثي وتضييق نطاقه',
        'صياغة أسئلة البحث',
        'فهم مناهج البحث الأساسية',
        'العثور على المصادر الأكاديمية وتقييمها',
        'قراءة الأدبيات الأكاديمية وتنظيمها',
        'إعادة صياغة المصادر والتأليف بينها',
        'بناء الحجج الأكاديمية',
        'هيكلة الكتابة الأكاديمية',
        'تجنّب الانتحال العلمي',
        'عرض البحث بوضوح',
      ],
      includes: [
        'دروس مصوّرة',
        'اختبارات قصيرة',
        'أوراق عمل بحثية',
        'تمارين عملية',
        'كرّاسة عمل قابلة للتنزيل',
        'التقييم النهائي',
        'شهادة إتمام',
      ],
      certificate,
      resources: {
        'arw-r1': 'كرّاسة البحث الأكاديمي',
        'arw-r2': 'قائمة التحقق من تقييم المصادر',
        'arw-r3': 'قوالب هيكلة المقال',
        'arw-r4': 'ملخّص الدورة',
      },
      modules: {
        'arw-m1': 'تحديد محور بحثك',
        'arw-m2': 'التعامل مع المصادر',
        'arw-m3': 'الكتابة والنزاهة الأكاديمية',
      },
      lessons: {
        'arw-l1': emptyLesson('اختيار موضوع بحثي وتضييق نطاقه', {
          quiz: knowledgeCheck,
          exercise: emptyExercise('ضيّق موضوعك بنفسك'),
        }),
        'arw-l2': emptyLesson('صياغة أسئلة البحث', { quiz: knowledgeCheck }),
        'arw-l3': emptyLesson('فهم مناهج البحث الأساسية', {
          resource: 'ورقة عمل مناهج البحث',
        }),
        'arw-l4': emptyLesson('العثور على المصادر الأكاديمية وتقييمها', {
          exercise: emptyExercise('قيّم مصدرًا'),
        }),
        'arw-l5': emptyLesson('قراءة الأدبيات الأكاديمية وتنظيمها', { quiz: knowledgeCheck }),
        'arw-l6': emptyLesson('إعادة صياغة المصادر والتأليف بينها', {
          resource: 'ورقة عمل للتدرّب على إعادة الصياغة',
        }),
        'arw-l7': emptyLesson('بناء الحجج الأكاديمية'),
        'arw-l8': emptyLesson('هيكلة الكتابة الأكاديمية', {
          exercise: emptyExercise('ابنِ هيكل حجّة'),
        }),
        'arw-l9': emptyLesson('تجنّب الانتحال العلمي وعرض البحث بوضوح', {
          quiz: knowledgeCheck,
        }),
      },
      finalAssessment: {
        title: 'تحدّي البحث الأكاديمي',
        description: '',
        questions: [],
      },
    },

    /* ============ COURSE 2: PROFESSIONALS ============ */
    'prompt-engineering': {
      title: 'هندسة الأوامر لرفع الإنتاجية في العمل',
      subtitle: 'تعليمات أفضل تعني نتائج أفضل من الذكاء الاصطناعي.',
      description:
        'تعلّم كيف تكتب أوامر أوضح، وتحصل على نتائج أفضل من الذكاء الاصطناعي، وتطبّق هندسة الأوامر على مهامك المهنية اليومية.',
      longDescription: 'تعلّم أساسيات هندسة الأوامر وطبّقها على مهام العمل اليومية.',
      level: 'من المبتدئ إلى المتوسط',
      duration: 'نحو 3 ساعات',
      outcomes: [
        'كتابة أوامر أوضح وأكثر تحديدًا',
        'تقديم السياق المناسب',
        'تحديد الأهداف والقيود',
        'التحكم في النبرة وشكل المخرجات',
        'تحسين الأوامر الضعيفة',
        'إعداد أوامر قابلة لإعادة الاستخدام في العمل',
        'تقييم مخرجات الذكاء الاصطناعي بعين ناقدة',
        'تطبيق كتابة الأوامر على مواقف عمل واقعية',
      ],
      includes: [
        'دروس مصوّرة',
        'اختبارات قصيرة',
        'أوراق عمل لكتابة الأوامر',
        'تمارين عملية',
        'كرّاسة أوامر قابلة للتنزيل',
        'التقييم النهائي',
        'شهادة إتمام',
      ],
      certificate,
      resources: {
        'pe-r1': 'كرّاسة هندسة الأوامر',
        'pe-r2': 'مكتبة قوالب الأوامر',
        'pe-r3': 'أمثلة على أوامر لبيئة العمل',
        'pe-r4': 'ملخّص الدورة',
      },
      modules: {
        'pe-m1': 'مدخل إلى هندسة الأوامر',
        'pe-m2': 'بناء أوامر أفضل',
        'pe-m3': 'كتابة الأوامر في العمل',
      },
      lessons: {
        'pe-l1': emptyLesson('ما هندسة الأوامر؟', {
          quiz: knowledgeCheck,
          exercise: emptyExercise('أعد صياغة طلب غامض'),
        }),
        'pe-l2': emptyLesson('لماذا يهمّ اختيار الكلمات؟', { quiz: knowledgeCheck }),
        'pe-l3': emptyLesson('مكوّنات الأمر القوي', {
          resource: 'ورقة عمل بنية الأمر',
        }),
        'pe-l4': emptyLesson('السياق والتحديد', {
          exercise: emptyExercise('حسّن هذا الأمر'),
        }),
        'pe-l5': emptyLesson('الدور والمهمة والهدف', { quiz: knowledgeCheck }),
        'pe-l6': emptyLesson('النبرة والجمهور والقيود', {
          resource: 'ورقة عمل النبرة والجمهور',
        }),
        'pe-l7': emptyLesson('رسائل البريد الإلكتروني والكتابة المهنية'),
        'pe-l8': emptyLesson('التقارير والعروض التقديمية والملخّصات', {
          exercise: emptyExercise('ابنِ أمرًا قابلًا لإعادة الاستخدام في العمل'),
        }),
        'pe-l9': emptyLesson('تحسين الأوامر وتطويرها خطوة بخطوة', { quiz: knowledgeCheck }),
      },
      finalAssessment: {
        title: 'تحدّي أوامر بيئة العمل',
        description: 'يكتب المتعلّمون ثلاثة أوامر ويحسّنونها انطلاقًا من مواقف عمل واقعية.',
        questions: [],
      },
    },
  },
}
