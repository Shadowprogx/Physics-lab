import type {
  BookExample,
  DielectricMaterialSpec,
  ExamChallenge,
  ExperimentId,
  HookeSpringSpec,
  LabSimState,
} from '../physics/types';

export interface ExperimentMeta {
  id: ExperimentId;
  numberLabel: string;
  shortTitleAr: string;
  fullTitleAr: string;
  titleEn: string;
  objectiveAr: string;
  apparatusAr: string[];
  keyFormulas: { labelAr: string; formula: string; noteAr?: string }[];
  procedureStepsAr: string[];
  examTipsAr: string[];
  partsLegend?: { num: number; nameEn: string; nameAr: string }[];
}

export const HOOKE_SPRINGS: HookeSpringSpec[] = [
  {
    id: 'lab_manual',
    nameAr: 'زنبرك المعمل (جدول الكتاب)',
    nameEn: 'Lab Soft Spring (k = 16.0 N/m)',
    kNPerM: 16.0,
    x0Cm: 9.0,
    wireColorHex: '#cbd5e1',
  },
  {
    id: 'medium_steel',
    nameAr: 'زنبرك متوسط الصلابة',
    nameEn: 'Medium Steel (k = 25.0 N/m)',
    kNPerM: 25.0,
    x0Cm: 8.5,
    wireColorHex: '#94a3b8',
  },
  {
    id: 'stiff_brass',
    nameAr: 'زنبرك نحاسي صلب',
    nameEn: 'Stiff Brass (k = 40.0 N/m)',
    kNPerM: 40.0,
    x0Cm: 8.0,
    wireColorHex: '#eab308',
  },
];

export const DIELECTRIC_MATERIALS: DielectricMaterialSpec[] = [
  {
    id: 'paper',
    nameAr: 'ورق عازل (Paper)',
    nameEn: 'Insulating Paper',
    k: 3.5,
    thicknessMm: 2.0,
    colorHex: '#f5f0e1',
    opacity: 0.98,
    roughness: 0.85,
  },
  {
    id: 'acrylic',
    nameAr: 'أكريليك شفاف (Acrylic)',
    nameEn: 'Plexiglass / Acrylic',
    k: 3.4,
    thicknessMm: 3.0,
    colorHex: '#bae6fd',
    opacity: 0.55,
    roughness: 0.15,
  },
  {
    id: 'glass',
    nameAr: 'زجاج بصري (Glass)',
    nameEn: 'Optical Glass',
    k: 6.0,
    thicknessMm: 2.5,
    colorHex: '#67e8f9',
    opacity: 0.5,
    roughness: 0.12,
  },
  {
    id: 'mica',
    nameAr: 'ميكا طبيعية (Mica)',
    nameEn: 'Natural Mica Sheet',
    k: 7.0,
    thicknessMm: 1.8,
    colorHex: '#d97706',
    opacity: 0.72,
    roughness: 0.35,
  },
  {
    id: 'ceramic',
    nameAr: 'سيراميك عالي العزل (Ceramic)',
    nameEn: 'Dielectric Ceramic',
    k: 12.0,
    thicknessMm: 4.0,
    colorHex: '#e2e8f0',
    opacity: 1.0,
    roughness: 0.45,
  },
];

export const EXPERIMENT_ORDER: ExperimentId[] = [
  'vernier',
  'micrometer',
  'hooke',
  'pendulum',
  'dielectric',
  'ohm',
];

export const EXPERIMENTS: Record<ExperimentId, ExperimentMeta> = {
  vernier: {
    id: 'vernier',
    numberLabel: '01-A',
    shortTitleAr: 'القدمة ذات الورنية',
    fullTitleAr: 'التجربة 1أ: القدمة ذات الورنية (القياسات الأساسية)',
    titleEn: 'Experiment 01: Vernier Caliper (0–160 mm, 1/20)',
    objectiveAr:
      'تعيين المساحة السطحية والحجم لكل من الأسطوانة (Cylinder) ومتوازي المستطيلات (Cuboid) بدقة عالية تصل إلى 0.05 mm باستخدام القدمة ذات الورنية.',
    apparatusAr: [
      'قدمة ذات ورنية من الفولاذ (Stainless steel 0–160 mm, LC = 0.05 mm)',
      'أسطوانة معدنية (Cylinder)',
      'متوازي مستطيلات (Cuboid)',
      'حلقة معدنية لقياس القطر الداخلي',
    ],
    partsLegend: [
      { num: 1, nameEn: 'Outside Jaws', nameAr: 'الفكان الخارجيان — لقياس الطول أو القطر الخارجي' },
      { num: 2, nameEn: 'Inside Jaws', nameAr: 'الفكان الداخليان — لقياس القطر الداخلي للأنابيب والحلقات' },
      { num: 3, nameEn: 'Depth Probe', nameAr: 'قضيب قياس العمق — يتحرك مع الورنية لقياس الأعماق' },
      { num: 4, nameEn: 'Main Scale (cm/mm)', nameAr: 'التدريج الرئيسي الثابت بالسنتيمتر والمليمتر' },
      { num: 6, nameEn: 'Vernier Scale (cm)', nameAr: 'تدريج الورنية المتحرك (دقة 0.05 mm)' },
      { num: 8, nameEn: 'Retainer / Lock', nameAr: 'مسمار التثبيت — لتأمين الفك المتحرك قبل أخذ القراءة' },
    ],
    keyFormulas: [
      {
        labelAr: 'قانون القراءة بالقدمة',
        formula: 'Reading = MSR + (VSR × 0.05 mm)',
        noteAr: 'MSR = آخر شرطة كاملة على يسار صفر الورنية، VSR = رقم الشرطة المنطبقة',
      },
      {
        labelAr: 'محيط قاعدة الأسطوانة',
        formula: 'C = 2πr  (where r = D / 2)',
      },
      {
        labelAr: 'المساحة الجانبية والكلية للأسطوانة',
        formula: 'A_lat = 2πrh   |   A_total = 2πrh + 2πr²',
      },
      {
        labelAr: 'حجم الأسطوانة ومتوازي المستطيلات',
        formula: 'V_cyl = πr²h   |   V_cuboid = L × W × H',
      },
    ],
    procedureStepsAr: [
      'تأكد عند إغلاق الفكين أن صفر الورنية ينطبق تماماً على صفر التدريج الرئيسي (Zero Error = 0).',
      'ضع الجسم (الأسطوانة أو المكعب) بين الفكين الخارجيين واضغط برفق ثم ثبت مسمار التثبيت.',
      'اقرأ عدد المليمترات الكاملة الموجودة مباشرة على يسار صفر الورنية (Main Scale Reading).',
      'ابحث عن أول شرطة في تدريج الورنية تنطبق تماماً على شرطة في التدريج الرئيسي، واضرب رقمها في 0.05 mm (أو اقرأ القيمة العشرية مباشرة).',
      'اجمع القراءتين للحصول على البعد بالمليمتر ثم احسب نصف القطر r = D/2 والمساحة والحجم.',
    ],
    examTipsAr: [
      'فخ شائع في الامتحان: لا تنسَ القسمة على 2 لتحويل القطر D إلى نصف القطر r قبل حساب 2πr أو πr²h!',
      'انتبه للوحدات: إذا كانت القياسات بالمليمتر (mm)، فالمساحة تكون بـ mm² والحجم بـ mm³ (اقسم على 1000 للتحويل إلى cm³).',
      'في ورقة النتائج المرفقة للأسطوانة: h = 55.90 mm و D = 30.10 mm فيكون المحيط الصحيح 2 × 3.1416 × 15.05 = 94.56 mm وليس 40.3 mm!',
    ],
  },

  micrometer: {
    id: 'micrometer',
    numberLabel: '01-B',
    shortTitleAr: 'الميكرومتر',
    fullTitleAr: 'التجربة 1ب: الميكرومتر اللولبي (Micrometer Screw Gauge)',
    titleEn: 'Experiment 01: Micrometer Screw Gauge (0–25 mm, 0.01 mm)',
    objectiveAr:
      'قياس السمك والأقطار الدقيقة جداً مثل سمك الأسلاك الحديدية (Iron Wire) والصفائح المعدنية (Plates) بدقة تصل إلى 0.01 mm.',
    apparatusAr: [
      'ميكرومتر لولبي (0–25 mm، خطوة Pitch = 0.50 mm، 50 قسم على الجلبة)',
      'سلك حديدي رفيع (Iron Wire)',
      'صفيحة معدنية رقيقة (Metal Plate)',
      'كرة فولاذية دقيقة',
    ],
    partsLegend: [
      { num: 1, nameEn: 'Frame', nameAr: 'الإطار المعدني (C-Frame) يحمل بيانات الدقة 0.01 mm' },
      { num: 2, nameEn: 'Anvil & Spindle', nameAr: 'السندان الثابت وعمود القياس المتحرك (يُحصر بينهما الجسم)' },
      { num: 3, nameEn: 'Lock Lever', nameAr: 'ذراع القفل لتثبيت القراءة ومنع دوران الأسطوانة' },
      { num: 4, nameEn: 'Sleeve (Main Scale)', nameAr: 'الكم الثابت: تدريج علوي كل 1 mm وتدريج سفلي لأنصاف المليمتر 0.5 mm' },
      { num: 5, nameEn: 'Thimble (50 divs)', nameAr: 'الجلبة الدوارة: 50 شرطة، كل دورة كاملة تتحرك 0.50 mm' },
      { num: 6, nameEn: 'Ratchet Knob', nameAr: 'مقبض السقاطة (الكلتش): يُدار حتى نسمع 3 تكات لضمان ضغط منتظم' },
    ],
    keyFormulas: [
      {
        labelAr: 'قيمة خطوة اللولب والدقة',
        formula: 'Pitch = 0.50 mm / rev   ⇒   LC = 0.50 / 50 = 0.01 mm',
        noteAr: 'دورتان كاملتان (2 revolutions) تحركان الفك مسافة 1.00 mm',
      },
      {
        labelAr: 'القراءة الكلية بالميكرومتر',
        formula: 'Reading = Sleeve(mm) + [0.50 if lower tick visible] + (Thimble × 0.01 mm)',
      },
    ],
    procedureStepsAr: [
      'ضع السلك أو الصفيحة بين السندان الثابت (Anvil) وعمود القياس (Spindle).',
      'أدر مقبض السقاطة (Ratchet Knob) — وليس الجلبة مباشرة — حتى يلامس الجسم وتسمع 3 تكات منتظمة (3 clicks).',
      'ثبّت ذراع القفل (Lock) ثم اقرأ آخر مليمتر كامل ظاهر على التدريج العلوي للكم (Sleeve).',
      'تحقق جيداً: هل توجد شرطة سفلية (0.5 mm) ظاهرة بعد آخر مليمتر كامل؟ إن ظهرت أضف 0.50 mm!',
      'اقرأ رقم الشرطة على الجلبة الدوارة (Thimble) المنطبقة على الخط المرجعي الأفقي واضربها في 0.01 mm ثم اجمع.',
    ],
    examTipsAr: [
      'أكبر فخ في امتحان الميكرومتر: نسيان شرطة النصف مليمتر (0.5 mm) السفلية! قارن بين مثال الكتاب 7.38 mm (لا توجد شرطة سفلية: 7.0 + 0.38) ومثال 7.72 mm (الشرطة السفلية ظاهرة: 7.5 + 0.22)!',
      'لو سألك الممتحن الشفوي: لماذا نستخدم الـ Ratchet Knob؟ الإجابة: لأنه يحتوي على Friction Clutch يمنع الضغط الزائد الذي قد يتلف الميكرومتر أو يعطي قراءة خاطئة (3 تكات).',
    ],
  },

  hooke: {
    id: 'hooke',
    numberLabel: '02',
    shortTitleAr: 'قانون هوك',
    fullTitleAr: 'التجربة 02: قانون هوك وتعيين ثابت الزنبرك',
    titleEn: "Experiment 02: Hooke's Law & Spring Constant (k)",
    objectiveAr:
      'تحقيق قانون هوك عملياً وإيجاد ثابت المرونة للزنبرك (Spring Constant k) عن طريق رسم العلاقة البيانية بين الوزن F_W والاستطالة Δx.',
    apparatusAr: [
      'قاعدة وحامل معدني (Support Base & Rod)',
      'مسطرة قياس رأسية مدرجة بالسنتيمتر',
      'زنبرك حلزوني (Helical Spring) ومؤشر قراءة منزلق',
      'حامل أثقال وأثقال مشقوقة (Slotted Weights: 20g – 160g)',
    ],
    keyFormulas: [
      {
        labelAr: 'قوة الوزن المعلّق',
        formula: 'F_W = m · g   (m in kg, g = 9.8 m/s²)',
        noteAr: 'مثلاً 20 g = 0.02 kg ⇒ F_W = 0.02 × 9.8 = 0.196 N',
      },
      {
        labelAr: 'مقدار الاستطالة',
        formula: 'Δx = |x_n − x₀|   (convert cm → m by ×10⁻²)',
      },
      {
        labelAr: 'ثابت الزنبرك من ميل الخط المستقيم',
        formula: 'F_W = k · Δx   ⇒   k = Slope = ΔF_W / Δx   [N/m]',
      },
    ],
    procedureStepsAr: [
      'علّق الزنبرك بدون أي أثقال وسجل القراءة الابتدائية للمؤشر على المسطرة (x₀).',
      'أضف ثقل 20 g (أو خطوات 10 g كما في الشرح) وانتظر حتى يستقر الزنبرك تماماً.',
      'سجل القراءة الجديدة للمؤشر (x_n) واحسب الاستطالة Δx = |x_n − x₀| وحوّلها للمتر.',
      'كرر إضافة الأثقال تدريجياً حتى 160 g مع تسجيل القوة F_W = m·g والاستطالة في الجدول.',
      'ارسم العلاقة بين F_W على المحور الرأسي و Δx (بالمتر) على المحور الأفقي؛ ميل الخط المستقيم يساوي ثابت الزنبرك k بوحدة N/m.',
    ],
    examTipsAr: [
      'انتبه للتحويل من الجرام للكيلوجرام (÷ 1000) ومن السنتيمتر للمتر (÷ 100) وإلا سيخرج ثابت الزنبرك k خاطئاً بـ 100 ضعف!',
      'لا تخلط بين قراءة المسطرة x_n وبين الاستطالة Δx = x_n − x₀؛ الرسم البياني يُرسم مع الاستطالة Δx وليس مع x_n.',
    ],
  },

  pendulum: {
    id: 'pendulum',
    numberLabel: '03',
    shortTitleAr: 'البندول البسيط',
    fullTitleAr: 'التجربة 03: البندول البسيط (تعيين عجلة الجاذبية g)',
    titleEn: 'Experiment 03: Simple Pendulum (Thread Pendulum)',
    objectiveAr:
      'دراسة الزمن الدوري لتذبذب بندول بسيط عند أطوال وكتل مختلفة، وإثبات أن الزمن الدوري T يعتمد على √L فقط ولا يعتمد على الكتلة m، وحساب عجلة الجاذبية g.',
    apparatusAr: [
      'قاعدة وحامل فولاذي طويل مع مسطرة قياس',
      'مشبكان (Boss Heads) ودبوس تعليق (Holding Pin)',
      'خيط صيد (Fishing Line) خفيف غير قابل للتمدد',
      'حامل أثقال وأثقال مشقوقة (40 g و 80 g) وساعة إيقاف رقمية (Digital Stopwatch)',
    ],
    keyFormulas: [
      {
        labelAr: 'التردد والتردد الزاوي',
        formula: 'T = 1 / f   |   f = ω / 2π   |   ω = √(g / L)',
      },
      {
        labelAr: 'الزمن الدوري للبندول البسيط',
        formula: 'T = 2π √(L / g)   ⇒   T² = (4π² / g) · L',
      },
      {
        labelAr: 'حساب عجلة الجاذبية من الرسم البياني (T² مع L)',
        formula: 'Slope = ΔT² / ΔL   ⇒   g = 4π² / Slope ≈ 9.81 m/s²',
        noteAr: 'ملحوظة مهمة: الورقة المطبوعة بها خطأ مطبعي (9.81 g/cm²) والصواب هو 9.81 m/s² أو 981 cm/s²',
      },
    ],
    procedureStepsAr: [
      'اضبط طول الخيط L من نقطة التعليق العلوية حتى مركز ثقل الكتلة (مثلاً L = 86 cm كما في شيت المعمل) وبكتلة 40 g.',
      'أزِح البندول جانباً بزاوية صغيرة (حوالي 15°–20° أو 20 cm جانباً) ثم اتركه برفق بدون دفعه وابدأ ساعة الإيقاف.',
      'احسب زمن 10 ذبذبات كاملة (t₁₀) ثم اقسم على 10 للحصول على الزمن الدوري T = t₁₀ / 10 (لتقليل خطأ رد الفعل البشري).',
      'كرر التجربة عند نفس الطول L = 86 cm مع تغيير الكتلة إلى 80 g: ستلاحظ أن الزمن الدوري T لم يتغير!',
      'غيّر الطول L لعدة قيم (50, 65, 80, 100 cm) وسجل T و T² وارسم T² مقابل L لحساب g = 4π² / Slope.',
    ],
    examTipsAr: [
      'سؤال شفوي مضمون 100%: لماذا نقيس زمن 10 ذبذبات بدلاً من ذبذبة واحدة؟ لتقليل نسبة الخطأ العشوائي في بدء وإيقاف ساعة الإيقاف (Reaction Time Error).',
      'سؤال شفوي ثانٍ: هل تتغير قيمة T لو ضاعفنا الكتلة من 40 g إلى 80 g؟ لا! لأن معادلة T = 2π√(L/g) لا تحتوي على الكتلة m.',
      'تذكر أن تحافظ على زاوية الإزاحة صغيرة (أقل من 20°) حتى يتحقق تقريب sin θ ≈ θ.',
    ],
  },

  dielectric: {
    id: 'dielectric',
    numberLabel: '04',
    shortTitleAr: 'ثابت العزل الكهربائي',
    fullTitleAr: 'التجربة 04: تعيين ثابت العزل الكهربائي لأي مادة',
    titleEn: 'Experiment 04: Determination of Dielectric Constant (k)',
    objectiveAr:
      'تعيين ثابت العزل الكهربائي (Dielectric Constant k) لمادة عازلة باستخدام مكثف متوازي اللوحين ومقياس سعة رقمي (Digital Multimeter).',
    apparatusAr: [
      'مكثف متوازي اللوحين دائري (Parallel-Plate Capacitor) على مجرى مدرج',
      'شرائح مواد عازلة مختلفة (ورق، أكريليك، زجاج، ميكا، سيراميك)',
      'أفوميتر رقمي يقيس السعة الكهربية (Digital Multimeter — Capacitance)',
      'كابلات توصيل (2 Connecting Cables) وقدمة ذات ورنية ومسطرة',
    ],
    keyFormulas: [
      {
        labelAr: 'سعة المكثف متوازي اللوحين',
        formula: 'C = k · ε₀ · (A / d)   where  ε₀ = 8.854 × 10⁻¹² F/m',
      },
      {
        labelAr: 'مساحة اللوح الدائري',
        formula: 'A = π · r² = π · (D / 2)²   (D in meters)',
      },
      {
        labelAr: 'حساب ثابت العزل الكهربائي k',
        formula: 'k = (C · d) / (ε₀ · A)   =   C / C₀   =   ε / ε₀',
        noteAr: 'ثابت العزل k كمية بلا وحدات (Dimensionless) ودائماً ≥ 1',
      },
    ],
    procedureStepsAr: [
      'قِس سمك المادة العازلة d بالقدمة ذات الورنية (أو الميكرومتر) وحوّله إلى متر (×10⁻³).',
      'قِس قطر اللوح الدائري D بالمسطرة واحسب المساحة A = π (D/2)² بالمتر المربع.',
      'أدخل الشريحة العازلة بعناية بين لوحي المكثف واضبط المسافة حتى تلامس الألواح الشريحة بإحكام.',
      'وصّل كابلي الأفوميتر بفتحتي لوحي المكثف واضبط الجهاز على قياس السعة (nF / pF) وسجل القراءة C.',
      'عوّض في القانون k = (C · d) / (ε₀ · A) أو قارن بقراءة الهواء C₀ لإيجاد k = C / C₀.',
    ],
    examTipsAr: [
      'أهم فخ حسابي في التجربة الرابعة: تحويل السعة من نانو فاراد (nF) إلى فاراد بالضرب في 10⁻⁹، وتحويل d و D من mm إلى m بالضرب في 10⁻³!',
      'ثابت العزل k ليس له وحدة قياس لأنه نسبة بين سعتين C / C₀ أو سماحيتين ε / ε₀.',
      'زيادة المسافة d تقلل السعة (تناسب عكسي)، بينما زيادة المساحة A أو إدخال عازل k تزيد السعة (تناسب طردي).',
    ],
  },

  ohm: {
    id: 'ohm',
    numberLabel: '05',
    shortTitleAr: 'قانون أوم والتوصيل',
    fullTitleAr: 'التجربة 05: قانون أوم وتوصيل المقاومات (توالي وتوازي)',
    titleEn: "Experiment 05: Ohm's Law & Series / Parallel Resistors",
    objectiveAr:
      'تحقيق قانون أوم عملياً (V = I·R) على لوحة الدوائر الكهربية وتعيين المقاومة المكافئة R_eq عند توصيل مقاومتين على التوالي (Series) أو على التوازي (Parallel) باستخدام الأميتر والفولتميتر الرقمي.',
    apparatusAr: [
      'لوحة الدوائر الكهربية الزرقاء بمصدر جهد مستمر متغير (0–12V / 2A DC Supply) وفيوز حماية',
      'كبسولتا مقاومات قياسية قابلة للتثبيت (Plug-in Cylindrical Resistors R₁ & R₂)',
      'أفوميتر رقمي مضبوط كأميتر لقياس شدة التيار I (mA) — يُوصَّل على التوالي',
      'أفوميتر رقمي مضبوط كفولتميتر لقياس فرق الجهد V (V) — يُوصَّل على التوازي',
      'أسلاك توصيل (Red & Black Banana Jumper Wires)',
    ],
    partsLegend: [
      { num: 1, nameEn: 'DC Supply (0–12V)', nameAr: 'بكرة تغيير الجهد المستمر ومفتاح التشغيل AC وفيوز الحماية' },
      { num: 2, nameEn: 'Socket Matrix Grid', nameAr: 'مربعات التوصيل البيضاء (كل مربع 9 فتحات متصلة كهربياً كعقدة واحدة)' },
      { num: 3, nameEn: 'R₁ & R₂ Capsules', nameAr: 'المقاومتان الأسطوانيتان الشفافتان المثبّتتان داخل مربعات اللوحة' },
      { num: 4, nameEn: 'Digital Ammeter (I)', nameAr: 'الأميتر الأصفر (يسار): يُوصَّل على التوالي لقياس التيار بالمللي أمبير (mA)' },
      { num: 5, nameEn: 'Digital Voltmeter (V)', nameAr: 'الفولتميتر الأصفر (يمين): يُوصَّل على التوازي مع المقاومات لقياس الجهد (V)' },
    ],
    keyFormulas: [
      {
        labelAr: 'قانون أوم وحساب المقاومة من الميل',
        formula: 'V = I · R   ⇒   R = Slope = ΔV / ΔI   (I in Amperes!)',
        noteAr: 'احذر: الأميتر يقرأ بـ mA، فلازم تقسم على 1000 للتحويل لأمبير (A) قبل القسمة!',
      },
      {
        labelAr: 'التوصيل على التوالي (Series)',
        formula: 'R_s = R₁ + R₂   |   I_total = I₁ = I₂   |   V = V₁ + V₂',
        noteAr: 'المقاومة المكافئة أكبر من أكبر مقاومة، والتيار ثابت في المقاومتين',
      },
      {
        labelAr: 'التوصيل على التوازي (Parallel)',
        formula: '1 / R_p = 1/R₁ + 1/R₂   ⇒   R_p = (R₁·R₂)/(R₁+R₂)',
        noteAr: 'فرق الجهد ثابت (V = V₁ = V₂) والتيار يتجزأ (I = I₁ + I₂)، و R_p أصغر من أصغر مقاومة',
      },
    ],
    procedureStepsAr: [
      'اضبط بكرة الجهد على الصفر قبل تشغيل المفتاح، وثبّت المقاومتين R₁ و R₂ في مربعات التوصيل باللوحة الزرقاء.',
      'اختر نوع التوصيل بأسلاك البنانا: مقاومة واحدة، أو توالي (الطرف الثاني لـ R₁ متصل بالأول لـ R₂)، أو توازي (أطراف R₁ و R₂ متصلة معاً في نفس العقدتين كما في الرسم).',
      'وصّل الأميتر (الأفوميتر اليسار) على التوالي في مسار التيار، ووصّل الفولتميتر (الأفوميتر اليمين) على التوازي بين طرفي المجموعة.',
      'شغّل مفتاح الطاقة وارفع الجهد تدريجياً (مثلاً 2V, 4V, 6V, 8V, 10V) وسجّل في كل خطوة قراءة الفولتميتر V وقراءة الأميتر I (mA).',
      'ارسم العلاقة بين V على المحور الرأسي و I (بالأمبير A) على المحور الأفقي؛ ميل الخط المستقيم يعطي المقاومة المكافئة R_eq بالأوم (Ω).',
    ],
    examTipsAr: [
      'سؤال شفوي مضمون في المعمل: كيف نوصّل الأميتر وكيف نوصّل الفولتميتر؟ الأميتر دائماً على التوالي (Series) ومقاومته الداخلية صغيرة جداً، بينما الفولتميتر دائماً على التوازي (Parallel) ومقاومته الداخلية كبيرة جداً!',
      'أكبر خطأ حسابي يقع فيه الطلاب: القسمة على التيار بوحدة mA مباشرة بدون ضربه في 10⁻³! مثلاً 6V ÷ 90mA = 6 ÷ 0.090 = 66.67 Ω وليس 0.066 Ω.',
      'تأكيد سريع لنتيجتك: في التوازي (Parallel) يجب أن تكون R_eq أصغر من أصغر مقاومة، وفي التوالي (Series) يجب أن تساوي مجموعهما.',
    ],
  },
};

export const BOOK_EXAMPLES: Record<ExperimentId, BookExample[]> = {
  vernier: [
    {
      id: 'v_fig1',
      titleAr: 'مثال الشكل 01 — القراءة 2.47 cm',
      badgeEn: 'Figure 01 · 24.70 mm',
      descriptionAr: 'المثال الرئيسي المرسوم في شيت القدمة ذات الورنية: صفر الورنية يقع بعد 2.4 cm (24 mm).',
      formulaSteps: [
        'MSR (Main Scale) = 24.00 mm = 2.40 cm',
        'Vernier Coincidence = 0.70 mm (division 14 × 0.05 mm)',
        'Total = 24.00 + 0.70 = 24.70 mm = 2.47 cm',
      ],
      finalResult: '2.47 cm  (24.70 mm)',
      applyState: { vernierMm: 24.7, vernierWorkpiece: 'none', vernierLocked: true },
      preferredCamera: 'closeup',
    },
    {
      id: 'v_fig2_3746',
      titleAr: 'مثال الشكل 02 (أ) — 37.46 mm',
      badgeEn: 'Figure 02 · 37.46 mm',
      descriptionAr: 'صفر الورنية يقع بين 37 mm و 38 mm والشرطة المنطبقة تقابل 0.46 mm.',
      formulaSteps: [
        'MSR = 37.00 mm (3.7 cm)',
        'Vernier fraction = 0.46 mm',
        'Total Reading = 37.00 + 0.46 = 37.46 mm',
      ],
      finalResult: '37.46 mm',
      applyState: { vernierMm: 37.46, vernierWorkpiece: 'none', vernierLocked: true },
      preferredCamera: 'closeup',
    },
    {
      id: 'v_fig2_4000',
      titleAr: 'مثال الشكل 02 (ب) — 40.00 mm',
      badgeEn: 'Figure 02 · 40.00 mm',
      descriptionAr: 'صفر الورنية ينطبق تماماً على خط الـ 4 cm (40 mm)، لذا الكسر العشري يساوي صفراً.',
      formulaSteps: [
        'MSR = 40.00 mm',
        'Vernier Coincidence = 0 × 0.05 = 0.00 mm',
        'Total Reading = 40.00 mm = 4.00 cm',
      ],
      finalResult: '40.00 mm',
      applyState: { vernierMm: 40.0, vernierWorkpiece: 'cuboid_l', vernierLocked: true },
      preferredCamera: 'closeup',
    },
    {
      id: 'v_fig2_3460',
      titleAr: 'مثال الشكل 02 (ج) — 34.60 mm',
      badgeEn: 'Figure 02 · 34.60 mm',
      descriptionAr: 'قراءة 34 mm كاملة على التدريج الرئيسي + 0.60 mm (الشرطة رقم 12 على ورنية 0.05 mm).',
      formulaSteps: [
        'MSR = 34.00 mm',
        'VSR = 12 × 0.05 = 0.60 mm',
        'Total Reading = 34.60 mm',
      ],
      finalResult: '34.60 mm',
      applyState: { vernierMm: 34.6, vernierWorkpiece: 'none', vernierLocked: true },
      preferredCamera: 'closeup',
    },
    {
      id: 'v_sheet_cyl',
      titleAr: 'نتائج شيت الأسطوانة (h=55.90, D=30.10)',
      badgeEn: 'Sheet Cylinder · D = 30.10 mm',
      descriptionAr: 'قياس قطر الأسطوانة من ورقة النتائج المرفقة وحساب المحيط والمساحة والحجم بدقة صحيحة.',
      formulaSteps: [
        'D = 30.10 mm  ⇒  r = D/2 = 15.05 mm,  h = 55.90 mm',
        'Circumference = 2πr = 2 × 3.1416 × 15.05 = 94.56 mm',
        'Lateral Area A_c = 94.56 × 55.90 = 5,286.0 mm²',
        'Volume V = πr²h = 3.1416 × 15.05² × 55.90 = 39,777 mm³ (39.78 cm³)',
      ],
      finalResult: 'A_lat = 5286 mm² · V = 39.78 cm³',
      applyState: { vernierMm: 30.1, vernierWorkpiece: 'cylinder_d', vernierLocked: true },
      preferredCamera: 'overview',
    },
  ],

  micrometer: [
    {
      id: 'm_fig4_738',
      titleAr: 'مثال الشكل 04 (أ) — 7.38 mm',
      badgeEn: 'Figure 04 · 7.38 mm',
      descriptionAr: 'الشرطة السفلية (0.5 mm) بعد الـ 7 غير ظاهرة، والخط الأفقي يقابل 38 على الجلبة.',
      formulaSteps: [
        'Sleeve whole mm = 7.00 mm',
        'Lower 0.5 mm mark visible? NO (+0.00 mm)',
        'Thimble reading = 38 × 0.01 = 0.38 mm',
        'Total = 7.00 + 0.38 = 7.38 mm',
      ],
      finalResult: '7.38 mm',
      applyState: { micrometerMm: 7.38, micrometerSample: 'plate', micrometerLocked: true },
      preferredCamera: 'closeup',
    },
    {
      id: 'm_fig4_772',
      titleAr: 'مثال الشكل 04 (ب) — 7.72 mm (انتبه للنصف!)',
      badgeEn: 'Figure 04 · 7.72 mm',
      descriptionAr: 'أهم مثال في الامتحان! الشرطة السفلية (7.5 mm) ظاهرة بوضوح قبل حافة الجلبة.',
      formulaSteps: [
        'Sleeve whole mm = 7.00 mm',
        'Lower 0.5 mm mark visible? YES (+0.50 mm ⇒ 7.50 mm)',
        'Thimble reading = 22 × 0.01 = 0.22 mm',
        'Total = 7.50 + 0.22 = 7.72 mm',
      ],
      finalResult: '7.72 mm',
      applyState: { micrometerMm: 7.72, micrometerSample: 'ball', micrometerLocked: true },
      preferredCamera: 'closeup',
    },
    {
      id: 'm_fig4_309',
      titleAr: 'مثال الشكل 04 (ج) — 3.09 mm',
      badgeEn: 'Figure 04 · 3.09 mm',
      descriptionAr: 'تظهر 3 مليمترات كاملة بدون شرطة نصف مليمتر، والجلبة عند الشرطة 9.',
      formulaSteps: [
        'Sleeve reading = 3.00 mm',
        'Thimble reading = 09 × 0.01 = 0.09 mm',
        'Total = 3.00 + 0.09 = 3.09 mm',
      ],
      finalResult: '3.09 mm',
      applyState: { micrometerMm: 3.09, micrometerSample: 'plate', micrometerLocked: true },
      preferredCamera: 'closeup',
    },
    {
      id: 'm_fig4_029',
      titleAr: 'مثال الشكل 04 (د) — 0.29 mm (سلك رفيع)',
      badgeEn: 'Figure 04 · 0.29 mm',
      descriptionAr: 'قياس قطر سلك حديدي رفيع أقل من نصف مليمتر: يظهر الصفر فقط + 29 على الجلبة.',
      formulaSteps: [
        'Sleeve reading = 0.00 mm',
        'Thimble reading = 29 × 0.01 = 0.29 mm',
        'Total = 0.29 mm',
      ],
      finalResult: '0.29 mm',
      applyState: { micrometerMm: 0.29, micrometerSample: 'wire', micrometerLocked: true },
      preferredCamera: 'closeup',
    },
  ],

  hooke: [
    {
      id: 'h_table1_full',
      titleAr: 'تحميل جدول شيت المعمل بالكامل (Table 1)',
      badgeEn: 'Table 1 · 20g → 160g',
      descriptionAr: 'تعبئة جميع القراءات الثمانية من ورقة التجربة 02 (من 20g حتى 160g) ورسم المنحنى وحساب k.',
      formulaSteps: [
        'm = 20g → F = 0.196 N, Δx = 0.004 m',
        'm = 60g → F = 0.588 N, Δx = 0.030 m',
        'm = 100g → F = 0.980 N, Δx = 0.058 m',
        'm = 160g → F = 1.568 N, Δx = 0.100 m  ⇒  k ≈ 16.0 N/m',
      ],
      finalResult: 'k ≈ 16.0 N/m',
      applyState: {
        hookeSpringId: 'lab_manual',
        hookeMassGrams: 160,
        hookeReadings: [
          { massGrams: 20, forceN: 0.196, positionCm: 9.4, deltaXCm: 0.4, deltaXMeters: 0.004 },
          { massGrams: 40, forceN: 0.392, positionCm: 10.5, deltaXCm: 1.5, deltaXMeters: 0.015 },
          { massGrams: 60, forceN: 0.588, positionCm: 12.0, deltaXCm: 3.0, deltaXMeters: 0.03 },
          { massGrams: 80, forceN: 0.784, positionCm: 13.1, deltaXCm: 4.1, deltaXMeters: 0.041 },
          { massGrams: 100, forceN: 0.98, positionCm: 14.8, deltaXCm: 5.8, deltaXMeters: 0.058 },
          { massGrams: 120, forceN: 1.176, positionCm: 16.4, deltaXCm: 7.4, deltaXMeters: 0.074 },
          { massGrams: 140, forceN: 1.372, positionCm: 17.5, deltaXCm: 8.5, deltaXMeters: 0.085 },
          { massGrams: 160, forceN: 1.568, positionCm: 19.0, deltaXCm: 10.0, deltaXMeters: 0.1 },
        ],
      },
      preferredCamera: 'overview',
    },
    {
      id: 'h_stiff_compare',
      titleAr: 'مقارنة مع زنبرك صلب (k = 40 N/m)',
      badgeEn: 'Stiff Spring · 100g',
      descriptionAr: 'لاحظ كيف تقل الاستطالة Δx عند زيادة ثابت المرونة k بنفس الكتلة 100 g.',
      formulaSteps: [
        'm = 100 g = 0.1 kg  ⇒  F_W = 0.98 N',
        'Δx = F_W / k = 0.98 / 40 = 0.0245 m = 2.45 cm',
        'الاستطالة أقل بكثير من الزنبرك اللين (6.13 cm)',
      ],
      finalResult: 'Δx = 2.45 cm  (k = 40 N/m)',
      applyState: {
        hookeSpringId: 'stiff_brass',
        hookeMassGrams: 100,
      },
      preferredCamera: 'overview',
    },
  ],

  pendulum: [
    {
      id: 'p_sheet_86_40g',
      titleAr: 'مثال شيت المعمل: L = 86 cm و m = 40 g',
      badgeEn: 'Step 5 · L=86 cm, 40g',
      descriptionAr: 'نفس الطول المكتوب بخط اليد في شيت التجربة 03 (L = 86 cm) مع كتلة 40 g.',
      formulaSteps: [
        'L = 86 cm = 0.86 m,  g = 9.81 m/s²',
        'T = 2π √(0.86 / 9.81) = 1.860 s',
        'Time for 10 oscillations: t₁₀ = 18.60 s',
      ],
      finalResult: 'T = 1.86 s  |  t₁₀ = 18.60 s',
      applyState: {
        pendulumLengthCm: 86,
        pendulumMassGrams: 40,
        pendulumAngleDeg: 14,
        pendulumRunning: true,
      },
      preferredCamera: 'overview',
    },
    {
      id: 'p_mass_invariance',
      titleAr: 'إثبات عدم تأثر T بالكتلة (m = 80 g)',
      badgeEn: 'Step 7 · Double Mass',
      descriptionAr: 'نضاعف الكتلة إلى 80 g عند نفس الطول 86 cm: لاحظ بقاء الزمن الدوري 1.86 s بدون تغيير!',
      formulaSteps: [
        'L = 86 cm (unchanged),  m = 80 g (2× mass)',
        'T = 2π √(L / g) = 1.860 s  (لا تعتمد على m)',
        'الاستنتاج: T دالة في √L فقط!',
      ],
      finalResult: 'T = 1.86 s (ثابت!)',
      applyState: {
        pendulumLengthCm: 86,
        pendulumMassGrams: 80,
        pendulumAngleDeg: 14,
        pendulumRunning: true,
      },
      preferredCamera: 'overview',
    },
    {
      id: 'p_full_table',
      titleAr: 'جدول كامل لحساب عجلة الجاذبية g',
      badgeEn: '4 Lengths → g = 9.81',
      descriptionAr: 'مجموعة 4 أطوال مختلفة (50، 65، 86، 100 cm) لرسم منحنى T² مقابل L واستنتاج g.',
      formulaSteps: [
        'L = 0.50 m → T = 1.419 s, T² = 2.013 s²',
        'L = 0.86 m → T = 1.860 s, T² = 3.461 s²',
        'L = 1.00 m → T = 2.006 s, T² = 4.024 s²',
        'g = 4π² / Slope = 9.81 m/s²',
      ],
      finalResult: 'g = 9.81 m/s²',
      applyState: {
        pendulumLengthCm: 100,
        pendulumMassGrams: 40,
        pendulumRunning: true,
        pendulumReadings: [
          { lengthCm: 50, massGrams: 40, tenOscS: 14.19, periodS: 1.419, tSquaredS2: 2.013 },
          { lengthCm: 65, massGrams: 40, tenOscS: 16.17, periodS: 1.617, tSquaredS2: 2.616 },
          { lengthCm: 86, massGrams: 40, tenOscS: 18.6, periodS: 1.86, tSquaredS2: 3.461 },
          { lengthCm: 100, massGrams: 40, tenOscS: 20.06, periodS: 2.006, tSquaredS2: 4.024 },
        ],
      },
      preferredCamera: 'overview',
    },
  ],

  dielectric: [
    {
      id: 'd_glass_200',
      titleAr: 'تعيين ثابت العزل للزجاج (Glass, k = 6.0)',
      badgeEn: 'Glass · D=200mm, d=2.5mm',
      descriptionAr: 'إدخال لوح زجاجي بسمك 2.5 mm بين لوحي مكثف قطرهما 200 mm وملاحظة قفزة السعة 6 أضعاف.',
      formulaSteps: [
        'D = 200 mm ⇒ r = 0.10 m ⇒ A = π(0.10)² = 0.031416 m²',
        'Air C₀ = ε₀ A / d = 0.1113 nF',
        'With Glass: C = 0.6676 nF (667.6 pF)',
        'k = (C · d) / (ε₀ · A) = 0.6676 / 0.1113 = 6.00',
      ],
      finalResult: 'k = 6.00  |  C = 0.668 nF',
      applyState: {
        dielectricMaterialId: 'glass',
        dielectricInserted: true,
        capacitorDiameterMm: 200,
        capacitorSeparationMm: 2.5,
        showElectricField: true,
      },
      preferredCamera: 'overview',
    },
    {
      id: 'd_paper_180',
      titleAr: 'مثال الورق العازل (Paper, k = 3.5)',
      badgeEn: 'Paper · D=180mm, d=2.0mm',
      descriptionAr: 'تطبيق مباشر لمعادلة الشيت باستخدام ورق عازل بسمك d = 2.0 mm.',
      formulaSteps: [
        'D = 180 mm ⇒ r = 0.09 m ⇒ A = 0.02545 m²',
        'd = 2.0 mm = 2.0 × 10⁻³ m',
        'C = 0.3943 nF ⇒ k = (C · d) / (ε₀ · A) = 3.50',
      ],
      finalResult: 'k = 3.50  |  C = 0.394 nF',
      applyState: {
        dielectricMaterialId: 'paper',
        dielectricInserted: true,
        capacitorDiameterMm: 180,
        capacitorSeparationMm: 2.0,
        showElectricField: true,
      },
      preferredCamera: 'overview',
    },
    {
      id: 'd_air_vs_ceramic',
      titleAr: 'مقارنة الهواء مع السيراميك (k = 12.0)',
      badgeEn: 'Ceramic · C = 12 × C₀',
      descriptionAr: 'السيراميك يضاعف قدرة المكثف على تخزين الشحنة والطاقة الكهربائية 12 ضعفاً مقارنة بالهواء!',
      formulaSteps: [
        'D = 200 mm, d = 4.0 mm',
        'C₀ (Air) = 0.0695 nF',
        'C (Ceramic) = 0.8345 nF  ⇒  k = C / C₀ = 12.0',
      ],
      finalResult: 'k = 12.0  |  C = 0.835 nF',
      applyState: {
        dielectricMaterialId: 'ceramic',
        dielectricInserted: true,
        capacitorDiameterMm: 200,
        capacitorSeparationMm: 4.0,
        showElectricField: true,
      },
      preferredCamera: 'closeup',
    },
  ],

  ohm: [
    {
      id: 'o_parallel_sheet',
      titleAr: 'توصيل مقاومتين على التوازي (مثل الكشكول!)',
      badgeEn: 'Parallel · 100Ω ∥ 200Ω',
      descriptionAr: 'نفس الدائرة المرسومة في كشكول المعمل: مقاومتان R₁=100Ω و R₂=200Ω موصلتان على التوازي مع مصدر 6V.',
      formulaSteps: [
        '1/R_p = 1/100 + 1/200 = 3/200  ⇒  R_p = 66.67 Ω',
        'V₁ = V₂ = 6.00 V (الجهد ثابت في التوازي)',
        'I₁ = 6/100 = 60 mA  |  I₂ = 6/200 = 30 mA',
        'I_total = I₁ + I₂ = 90.0 mA  (R_p = 6 / 0.090 = 66.67 Ω)',
      ],
      finalResult: 'R_p = 66.67 Ω  |  I = 90.0 mA',
      applyState: {
        ohmMode: 'parallel',
        ohmVoltageV: 6,
        ohmR1Ohm: 100,
        ohmR2Ohm: 200,
        ohmPowerOn: true,
        ohmReadings: [
          { mode: 'parallel', voltageV: 2, currentMa: 30, resistanceOhm: 66.67 },
          { mode: 'parallel', voltageV: 4, currentMa: 60, resistanceOhm: 66.67 },
          { mode: 'parallel', voltageV: 6, currentMa: 90, resistanceOhm: 66.67 },
          { mode: 'parallel', voltageV: 8, currentMa: 120, resistanceOhm: 66.67 },
        ],
      },
      preferredCamera: 'overview',
    },
    {
      id: 'o_series_compare',
      titleAr: 'توصيل نفس المقاومتين على التوالي (Series)',
      badgeEn: 'Series · 100Ω + 200Ω',
      descriptionAr: 'قارن مع التوازي: نفس المصدر 6V لكن المقاومة المكافئة تضاعفت إلى 300Ω فانخفض التيار إلى 20mA فقط!',
      formulaSteps: [
        'R_s = R₁ + R₂ = 100 + 200 = 300 Ω',
        'I_total = V / R_s = 6 / 300 = 0.020 A = 20.0 mA',
        'V₁ = I·R₁ = 2.00 V  |  V₂ = I·R₂ = 4.00 V  (المجموع = 6V)',
      ],
      finalResult: 'R_s = 300 Ω  |  I = 20.0 mA',
      applyState: {
        ohmMode: 'series',
        ohmVoltageV: 6,
        ohmR1Ohm: 100,
        ohmR2Ohm: 200,
        ohmPowerOn: true,
        ohmReadings: [
          { mode: 'series', voltageV: 3, currentMa: 10, resistanceOhm: 300 },
          { mode: 'series', voltageV: 6, currentMa: 20, resistanceOhm: 300 },
          { mode: 'series', voltageV: 9, currentMa: 30, resistanceOhm: 300 },
          { mode: 'series', voltageV: 12, currentMa: 40, resistanceOhm: 300 },
        ],
      },
      preferredCamera: 'overview',
    },
    {
      id: 'o_single_ohm',
      titleAr: 'تحقيق قانون أوم لمقاومة منفردة (R₁ = 150 Ω)',
      badgeEn: "Ohm's Law · Single 150Ω",
      descriptionAr: 'تطبيق مباشر لقانون أوم V = I·R على مقاومة واحدة برسم العلاقة الخطية بين V و I.',
      formulaSteps: [
        'V = 3V → I = 20 mA  |  V = 6V → I = 40 mA  |  V = 9V → I = 60 mA',
        'Slope = ΔV / ΔI = (9 − 3) / (0.060 − 0.020) = 150 Ω',
      ],
      finalResult: 'R₁ = 150 Ω  (Slope = ΔV/ΔI)',
      applyState: {
        ohmMode: 'single',
        ohmVoltageV: 6,
        ohmR1Ohm: 150,
        ohmR2Ohm: 200,
        ohmPowerOn: true,
        ohmReadings: [
          { mode: 'single', voltageV: 3, currentMa: 20, resistanceOhm: 150 },
          { mode: 'single', voltageV: 6, currentMa: 40, resistanceOhm: 150 },
          { mode: 'single', voltageV: 9, currentMa: 60, resistanceOhm: 150 },
        ],
      },
      preferredCamera: 'closeup',
    },
  ],
};

export const EXAM_CHALLENGES: Record<ExperimentId, ExamChallenge[]> = {
  vernier: [
    {
      id: 'exam_v_1',
      experimentId: 'vernier',
      promptAr: 'اقرأ قطر الأسطوانة الظاهر على القدمة ذات الورنية بالمليمتر (mm):',
      hintAr: 'اقرأ المليمترات الكاملة على يسار صفر الورنية ثم أضف رقم الشرطة المنطبقة × 0.05 mm.',
      unit: 'mm',
      expectedValue: 32.65,
      tolerancePercent: 1.5,
      applyState: { vernierMm: 32.65, vernierWorkpiece: 'cylinder_d', vernierLocked: true },
      solutionSteps: [
        'التدريج الرئيسي قبل صفر الورنية = 32.00 mm',
        'الشرطة المنطبقة على الورنية = 13 (13 × 0.05 = 0.65 mm)',
        'القراءة النهائية = 32.65 mm',
      ],
      preferredCamera: 'closeup',
    },
    {
      id: 'exam_v_2',
      experimentId: 'vernier',
      promptAr: 'احسب نصف قطر الأسطوانة (r = D/2) بالمليمتر من القراءة الحالية للقدمة:',
      hintAr: 'اقرأ القطر D أولاً من القدمة ثم اقسمه على 2!',
      unit: 'mm',
      expectedValue: 15.05,
      tolerancePercent: 1.5,
      applyState: { vernierMm: 30.1, vernierWorkpiece: 'cylinder_d', vernierLocked: true },
      solutionSteps: [
        'قراءة القطر D = 30.10 mm',
        'نصف القطر r = D / 2 = 30.10 / 2 = 15.05 mm',
      ],
      preferredCamera: 'closeup',
    },
  ],

  micrometer: [
    {
      id: 'exam_m_1',
      experimentId: 'micrometer',
      promptAr: 'اقرأ سمك العينة على الميكرومتر بالمليمتر (انتبه لشرطة الـ 0.5 mm السفلية!):',
      hintAr: 'انظر إن كانت شرطة النصف مليمتر السفلية ظاهرة قبل حافة الجلبة الدوارة.',
      unit: 'mm',
      expectedValue: 7.72,
      tolerancePercent: 1.2,
      applyState: { micrometerMm: 7.72, micrometerSample: 'ball', micrometerLocked: true },
      solutionSteps: [
        'التدريج العلوي = 7.00 mm + شرطة سفلية ظاهرة 0.50 mm = 7.50 mm',
        'قراءة الجلبة = 22 × 0.01 = 0.22 mm',
        'القراءة النهائية = 7.72 mm',
      ],
      preferredCamera: 'closeup',
    },
    {
      id: 'exam_m_2',
      experimentId: 'micrometer',
      promptAr: 'اقرأ قطر السلك الحديدي المضبوط على الميكرومتر بالمليمتر (mm):',
      hintAr: 'الشرطة السفلية بعد الـ 4 غير ظاهرة في هذا السؤال.',
      unit: 'mm',
      expectedValue: 4.36,
      tolerancePercent: 1.5,
      applyState: { micrometerMm: 4.36, micrometerSample: 'wire', micrometerLocked: true },
      solutionSteps: [
        'التدريج العلوي = 4.00 mm (لا توجد شرطة سفلية ظاهرة)',
        'قراءة الجلبة = 36 × 0.01 = 0.36 mm',
        'القراءة النهائية = 4.36 mm',
      ],
      preferredCamera: 'closeup',
    },
  ],

  hooke: [
    {
      id: 'exam_h_1',
      experimentId: 'hooke',
      promptAr: 'تم تعليق كتلة 100 g على زنبرك (x₀ = 8.5 cm) فوصل المؤشر إلى 12.42 cm. احسب ثابت الزنبرك k بوحدة N/m:',
      hintAr: 'F_W = 0.1 × 9.8 = 0.98 N، والاستطالة Δx بالمتر = (12.42 - 8.5) / 100، ثم k = F_W / Δx.',
      unit: 'N/m',
      expectedValue: 25.0,
      tolerancePercent: 3.0,
      applyState: { hookeSpringId: 'medium_steel', hookeMassGrams: 100 },
      solutionSteps: [
        'F_W = 0.100 kg × 9.8 m/s² = 0.98 N',
        'Δx = 12.42 − 8.50 = 3.92 cm = 0.0392 m',
        'k = F_W / Δx = 0.98 / 0.0392 = 25.0 N/m',
      ],
      preferredCamera: 'overview',
    },
  ],

  pendulum: [
    {
      id: 'exam_p_1',
      experimentId: 'pendulum',
      promptAr: 'البندول مضبوط الآن على طول L = 86 cm. احسب الزمن الدوري T (بالثانية) لذبذبة واحدة:',
      hintAr: 'استخدم القانون T = 2π √(L / g) بعد تحويل L إلى متر (0.86 m) مع g = 9.81 m/s².',
      unit: 's',
      expectedValue: 1.86,
      tolerancePercent: 3.0,
      applyState: { pendulumLengthCm: 86, pendulumMassGrams: 40, pendulumRunning: true },
      solutionSteps: [
        'L = 86 cm = 0.86 m',
        'T = 2 × 3.1416 × √(0.86 / 9.81)',
        'T = 1.86 s (وزمن 10 ذبذبات = 18.6 s)',
      ],
      preferredCamera: 'overview',
    },
  ],

  dielectric: [
    {
      id: 'exam_d_1',
      experimentId: 'dielectric',
      promptAr: 'لوحا المكثف بقطر D = 200 mm وسمك العازل d = 2.5 mm وقراءة الأفوميتر C = 0.668 nF. احسب ثابت العزل k:',
      hintAr: 'احسب A = π(0.1)² = 0.031416 m² ثم k = (C × 10⁻⁹ × d × 10⁻³) / (8.854 × 10⁻¹² × A).',
      unit: 'k',
      expectedValue: 6.0,
      tolerancePercent: 3.5,
      applyState: {
        dielectricMaterialId: 'glass',
        dielectricInserted: true,
        capacitorDiameterMm: 200,
        capacitorSeparationMm: 2.5,
        showElectricField: true,
      },
      solutionSteps: [
        'A = π × (0.10)² = 0.031416 m²',
        'C · d = 0.6676 × 10⁻⁹ × 2.5 × 10⁻³ = 1.669 × 10⁻¹²',
        'ε₀ · A = 8.854 × 10⁻¹² × 0.031416 = 2.782 × 10⁻¹³',
        'k = 1.669 × 10⁻¹² / 2.782 × 10⁻¹³ = 6.00 (زجاج)',
      ],
      preferredCamera: 'overview',
    },
  ],

  ohm: [
    {
      id: 'exam_o_1',
      experimentId: 'ohm',
      promptAr: 'المقاومتان R₁ = 100 Ω و R₂ = 200 Ω موصلتان على التوازي (Parallel) عند جهد V = 6.00 V وقراءة الأميتر I = 90.0 mA. احسب المقاومة المكافئة R_eq بالأوم (Ω):',
      hintAr: 'حوّل التيار من mA إلى A بالقسمة على 1000 (0.090 A) ثم احسب R_eq = V / I، أو استخدم (R₁·R₂)/(R₁+R₂).',
      unit: 'Ω',
      expectedValue: 66.67,
      tolerancePercent: 2.5,
      applyState: {
        ohmMode: 'parallel',
        ohmVoltageV: 6,
        ohmR1Ohm: 100,
        ohmR2Ohm: 200,
        ohmPowerOn: true,
      },
      solutionSteps: [
        'I = 90.0 mA = 0.090 A',
        'R_eq = V / I = 6.00 / 0.090 = 66.67 Ω',
        'التحقق بالقانون: (100 × 200) / (100 + 200) = 20000 / 300 = 66.67 Ω',
      ],
      preferredCamera: 'overview',
    },
    {
      id: 'exam_o_2',
      experimentId: 'ohm',
      promptAr: 'تم توصيل R₁ = 150 Ω و R₂ = 220 Ω على التوالي (Series) بجهد V = 7.40 V. احسب قراءة الأميتر I بوحدة المللي أمبير (mA):',
      hintAr: 'احسب أولاً R_s = R₁ + R₂ ثم I = V / R_s واضرب الناتج في 1000 للتحويل إلى mA.',
      unit: 'mA',
      expectedValue: 20.0,
      tolerancePercent: 2.5,
      applyState: {
        ohmMode: 'series',
        ohmVoltageV: 7.4,
        ohmR1Ohm: 150,
        ohmR2Ohm: 220,
        ohmPowerOn: true,
      },
      solutionSteps: [
        'R_s = 150 + 220 = 370 Ω',
        'I = V / R_s = 7.40 / 370 = 0.020 A = 20.0 mA',
      ],
      preferredCamera: 'overview',
    },
  ],
};

export const INITIAL_SIM_STATE: LabSimState = {
  vernierMm: 24.7,
  vernierWorkpiece: 'cylinder_d',
  vernierLocked: false,

  micrometerMm: 7.72,
  micrometerSample: 'wire',
  micrometerLocked: false,

  hookeSpringId: 'lab_manual',
  hookeMassGrams: 60,
  hookeReadings: [],

  pendulumLengthCm: 86,
  pendulumMassGrams: 40,
  pendulumAngleDeg: 22,
  pendulumRunning: true,
  pendulumStopwatchRunning: false,
  pendulumElapsedS: 0,
  pendulumOscCount: 0,
  pendulumReadings: [],

  dielectricMaterialId: 'glass',
  dielectricInserted: true,
  capacitorDiameterMm: 200,
  capacitorSeparationMm: 2.5,
  showElectricField: true,
  dielectricReadings: [],

  ohmVoltageV: 6.0,
  ohmR1Ohm: 100,
  ohmR2Ohm: 200,
  ohmMode: 'parallel',
  ohmPowerOn: true,
  ohmReadings: [],
};

export interface ExperimentYoutubeLink {
  url: string;
  labelEn: string;
  labelAr: string;
}

export const EXPERIMENT_YOUTUBE_LINKS: Record<ExperimentId, ExperimentYoutubeLink> = {
  vernier: {
    url: 'https://youtu.be/88sbZmOPju0',
    labelEn: 'Experiment 01: Basic Measurement Techniques',
    labelAr: 'فيديو شرح التجربة 01 على يوتيوب (الورنية والميكرومتر)',
  },
  micrometer: {
    url: 'https://youtu.be/88sbZmOPju0',
    labelEn: 'Experiment 01: Basic Measurement Techniques',
    labelAr: 'فيديو شرح التجربة 01 على يوتيوب (الورنية والميكرومتر)',
  },
  hooke: {
    url: 'https://youtu.be/hET3txfCxDs',
    labelEn: "Experiment 02: Hooke's Law",
    labelAr: 'فيديو شرح التجربة 02 على يوتيوب (قانون هوك)',
  },
  pendulum: {
    url: 'https://youtu.be/LBb_W5XZ7c4',
    labelEn: 'Experiment 03: Simple Pendulum',
    labelAr: 'فيديو شرح التجربة 03 على يوتيوب (البندول البسيط)',
  },
  dielectric: {
    url: 'https://youtu.be/6ivggE9Mj3I',
    labelEn: 'Experiment 04: Determination of Dielectric Constant',
    labelAr: 'فيديو شرح التجربة 04 على يوتيوب (ثابت العزل الكهربائي)',
  },
  ohm: {
    url: 'https://youtu.be/imkyM1jyH3Q',
    labelEn: "Experiment 05: Ohm's Law",
    labelAr: 'فيديو شرح التجربة 05 على يوتيوب (قانون أوم)',
  },
};

