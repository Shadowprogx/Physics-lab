import type {
  DeepIntuitionCard,
  ExperimentId,
  LabQuestion,
} from '../physics/types';

/**
 * 36 Exam-Authentic Bilingual Questions (6 per experiment):
 * - Numeric 3D Instrument Readings & Calculations (with smart mistake trap diagnosis)
 * - Hands-On 3D Lab Missions (physically configure the 3D bench & verify!)
 * - Predict-Observe-Explain Conceptual MCQs (with Live 3D Proof animation!)
 * - Professor Viva / Oral Exam Essentials
 */
export const QUESTION_BANK: LabQuestion[] = [
  // =========================================================================
  // 01-A · VERNIER CALIPER (6 Questions)
  // =========================================================================
  {
    id: 'q_v_read1',
    experimentId: 'vernier',
    kind: 'numeric',
    category: 'reading',
    difficulty: 'core',
    titleEn: 'Direct 3D Vernier Reading',
    promptEn: 'Read the cylinder diameter shown on the 3D Vernier Caliper & optical lens (in mm):',
    promptAr: 'اقرأ قطر الأسطوانة الظاهر على القدمة ذات الورنية والعدسة المكبرة بالمليمتر (mm):',
    hintEn: 'Find whole millimeters just left of Vernier zero (MSR), then add (aligned division × 0.05 mm).',
    hintAr: 'اقرأ المليمترات الكاملة على يسار صفر الورنية (MSR) ثم أضف (رقم الشرطة المنطبقة × 0.05 mm).',
    unit: 'mm',
    expectedValue: 32.65,
    tolerancePercent: 1.2,
    trapKind: 'vernier_cm_mm',
    applyState: { vernierMm: 32.65, vernierWorkpiece: 'cylinder_d', vernierLocked: true },
    preferredCamera: 'closeup',
    solutionStepsEn: [
      'MSR (last full mm tick left of Vernier zero) = 32.00 mm',
      'Coinciding Vernier division = 13  ⇒  13 × 0.05 mm = 0.65 mm',
      'Total Reading = 32.00 + 0.65 = 32.65 mm',
    ],
    solutionStepsAr: [
      'التدريج الرئيسي قبل صفر الورنية = 32.00 mm',
      'الشرطة المنطبقة رقم 13 ⇒ 13 × 0.05 = 0.65 mm',
      'القراءة الكلية = 32.00 + 0.65 = 32.65 mm',
    ],
    deepTakeawayEn:
      'Every Vernier reading splits into two parts: integer mm from the fixed beam (MSR) + fractional precision from the aligned tick (VSR × 0.05 mm).',
    deepTakeawayAr:
      'أي قراءة للقدمة تتكون من جزئين فقط: المليمترات الكاملة قبل صفر الورنية + الكسر من الشرطة المنطبقة تماماً.',
  },
  {
    id: 'q_v_radius',
    experimentId: 'vernier',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'exam',
    titleEn: 'Diameter-to-Radius Trap',
    promptEn: 'Read the clamped brass cylinder Diameter D on the caliper, then calculate its RADIUS r (in mm):',
    promptAr: 'اقرأ قطر الأسطوانة D من القدمة أولاً، ثم احسب نصف القطر r بالمليمتر (mm):',
    hintEn: 'Careful! The jaws measure Diameter D = 30.10 mm — divide by 2 for radius r = D / 2.',
    hintAr: 'انتبه للفخ! الفكان يقيسان القطر D = 30.10 mm — لازم تقسم على 2 عشان تجيب نصف القطر r.',
    unit: 'mm',
    expectedValue: 15.05,
    tolerancePercent: 1.5,
    trapKind: 'vernier_radius',
    applyState: { vernierMm: 30.1, vernierWorkpiece: 'cylinder_d', vernierLocked: true },
    preferredCamera: 'closeup',
    solutionStepsEn: [
      'Caliper Diameter Reading: D = 30.00 + (2 × 0.05) = 30.10 mm',
      'Radius r = D / 2 = 30.10 / 2 = 15.05 mm',
    ],
    solutionStepsAr: [
      'قراءة القطر من القدمة: D = 30.10 mm',
      'نصف القطر r = D / 2 = 30.10 ÷ 2 = 15.05 mm',
    ],
    deepTakeawayEn:
      'Never plug Diameter D straight into πr²h! Missing the ÷2 makes your area 4× too big and your volume 4× wrong.',
    deepTakeawayAr:
      'لو نسيت القسمة على 2 وعوّضت بالقطر D مكان r في πr²h هتطلع المساحة والحجم أكبر بـ 4 أضعاف غلط!',
  },
  {
    id: 'q_v_circum',
    experimentId: 'vernier',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'challenge',
    titleEn: 'Cylinder Base Circumference',
    promptEn: 'For the lab sheet cylinder (D = 30.10 mm), compute the true base circumference C = 2πr (in mm):',
    promptAr: 'لأسطوانة شيت المعمل (D = 30.10 mm)، احسب المحيط الصحيح للقاعدة C = 2πr بالمليمتر (mm):',
    hintEn: 'r = 15.05 mm ⇒ C = 2 × 3.1416 × 15.05 (or simply π × D).',
    hintAr: 'r = 15.05 mm ⇒ المحيط C = 2 × 3.1416 × 15.05 (أو مباشرة π × D).',
    unit: 'mm',
    expectedValue: 94.56,
    tolerancePercent: 1.8,
    trapKind: 'vernier_volume',
    applyState: { vernierMm: 30.1, vernierWorkpiece: 'cylinder_d', vernierLocked: true },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'D = 30.10 mm  ⇒  r = 15.05 mm',
      'C = 2πr = πD = 3.1416 × 30.10 = 94.56 mm',
      '(Note: the handwritten sheet had a mistake writing 40.3 mm — always verify!)',
    ],
    solutionStepsAr: [
      'D = 30.10 mm ⇒ r = 15.05 mm',
      'C = 2πr = πD = 3.1416 × 30.10 = 94.56 mm',
      'تذكر أن الورقة المكتوبة بخط اليد كانت كاتبة 40.3 mm بالغلط — القيمة الصحيحة 94.56 mm!',
    ],
    deepTakeawayEn:
      'Quick mental sanity check in exams: since π ≈ 3.14, circumference is ALWAYS a bit more than 3× the diameter (3 × 30 ≈ 94.6 mm).',
    deepTakeawayAr:
      'اختبار سريع لنفسك في الامتحان: المحيط دائماً أكبر بشوية من 3 أضعاف القطر (3 × 30 ≈ 94.6 mm).',
  },
  {
    id: 'q_v_task',
    experimentId: 'vernier',
    kind: 'interact',
    category: 'hands_on',
    difficulty: 'core',
    titleEn: '3D Bench Mission: Clamp Cuboid',
    promptEn: 'Operate the 3D Vernier Caliper: select the Cuboid workpiece, slide the jaws to exactly 40.00 mm, and engage the Lock screw.',
    promptAr: 'مهمة عملية على الـ 3D: اختَر متوازي المستطيلات (Cuboid)، حرّك الفك بالظبط إلى 40.00 mm، وثبّت مسمار القفل (Lock).',
    hintEn: 'Use the Workpiece buttons below the 3D stage, slide/nudge to 40.00 mm, then click Lock.',
    hintAr: 'اختَر Cuboid من أزرار العينة أسفل الشاشة، اضبط المنزلق على 40.00 mm، ثم اضغط Lock.',
    applyState: { vernierMm: 22.4, vernierWorkpiece: 'cylinder_d', vernierLocked: false },
    preferredCamera: 'overview',
    interactRules: [
      {
        field: 'vernierWorkpiece',
        expectedEquals: 'cuboid_l',
        labelEn: 'Workpiece set to Cuboid',
        labelAr: 'اختيار عينة Cuboid',
      },
      {
        field: 'vernierMm',
        expectedNumber: 40.0,
        tolerance: 0.15,
        labelEn: 'Jaw reading at 40.00 mm (±0.15)',
        labelAr: 'ضبط الفك على 40.00 mm',
      },
      {
        field: 'vernierLocked',
        expectedEquals: true,
        labelEn: 'Lock screw engaged',
        labelAr: 'تفعيل مسمار التثبيت Lock',
      },
    ],
    solutionStepsEn: [
      'Click "Cuboid" in the Workpiece selector.',
      'Slide the jaw (or use +0.05 / -0.05) until 40.00 mm.',
      'Click "Lock" to secure the measurement before reading.',
    ],
    solutionStepsAr: [
      'اختر Cuboid من شريط العينات أسفل الجهاز.',
      'حرّك الفك حتى 40.00 mm بالضبط.',
      'اضغط Lock لتثبيت الفك المتحرك قبل أخذ القراءة.',
    ],
    deepTakeawayEn:
      'In a real lab, locking the thumb screw before removing the workpiece prevents accidental jaw slip while you inspect the scale.',
    deepTakeawayAr:
      'في المعمل الحقيقي، تثبيت مسمار القفل قبل إخراج الجسم يمنع تحرك الفك أثناء قراءة التدريج.',
  },
  {
    id: 'q_v_concept',
    experimentId: 'vernier',
    kind: 'mcq',
    category: 'concept',
    difficulty: 'exam',
    titleEn: 'Predict Zero Coincidence',
    promptEn: 'When the Vernier zero line sits EXACTLY on the 4.0 cm (40 mm) main scale mark, what is the fractional VSR reading?',
    promptAr: 'عندما ينطبق خط صفر الورنية تماماً على شرطة 4.0 cm (40 mm) على التدريج الرئيسي، كم يكون الكسر العشري (VSR)؟',
    hintEn: 'Think: if zero aligns perfectly, how far past 40 mm has the jaw moved?',
    hintAr: 'فكّر: لو الصفر منطبق تماماً على 40 mm، هل الفك تخطى الـ 40 mm بأي جزء؟',
    applyState: { vernierMm: 34.6, vernierWorkpiece: 'none', vernierLocked: false },
    preferredCamera: 'closeup',
    options: [
      { id: 'a', textEn: '0.00 mm (VSR = 0, exact 40.00 mm)', textAr: '0.00 mm (القراءة 40.00 mm بالضبط)' },
      { id: 'b', textEn: '0.05 mm (because LC is 0.05 mm)', textAr: '0.05 mm (لأن دقة الجهاز 0.05)' },
      { id: 'c', textEn: '0.50 mm (halfway to next mm)', textAr: '0.50 mm (نصف مليمتر)' },
      { id: 'd', textEn: '0.40 mm (matches the 4 cm mark)', textAr: '0.40 mm (تساوي رقم 4 cm)' },
    ],
    correctOptionId: 'a',
    proofState: { vernierMm: 40.0, vernierWorkpiece: 'cuboid_l', vernierLocked: true },
    proofCamera: 'closeup',
    proofLabelEn: 'Watch 40.00 mm Exact Alignment on 3D',
    proofLabelAr: 'شاهد الانطباق التام عند 40.00 mm على الـ 3D',
    solutionStepsEn: [
      'When Vernier 0 aligns directly with a main tick, both 0 and 10 (end tick) align.',
      'The fractional offset is 0 × 0.05 = 0.00 mm ⇒ 40.00 mm.',
    ],
    solutionStepsAr: [
      'عند انطباق صفر الورنية تماماً على شرطة التدريج الرئيسي، تكون الشرطة 0 منطبقة.',
      'الكسر العشري = 0 × 0.05 = 0.00 mm وتصبح القراءة 40.00 mm بالضبط.',
    ],
    deepTakeawayEn:
      'Notice the two decimal places: writing 40.00 mm (not just 40) signals that you verified precision down to 0.05 mm!',
    deepTakeawayAr:
      'كتابة 40.00 mm بصفرين بعد العلامة العشرية مهمة في تقرير المعمل لأنها تثبت دقة القياس لأقرب 0.05 mm.',
  },
  {
    id: 'q_v_viva',
    experimentId: 'vernier',
    kind: 'mcq',
    category: 'viva',
    difficulty: 'core',
    titleEn: 'Oral Exam: Caliper Parts',
    promptEn: 'Professor asks: "Which part of the Vernier Caliper measures the INNER diameter of a hollow pipe or ring?"',
    promptAr: 'سؤال شفوي من الدكتور: "أي جزء في القدمة ذات الورنية نستخدمه لقياس القطر الداخلي لأنبوبة أو حلقة؟"',
    hintEn: 'Look at the top pair of smaller knife-edge jaws on the 3D caliper.',
    hintAr: 'انظر للزوج العلوي الصغير من الفكين في مجسم القدمة 3D.',
    applyState: { vernierMm: 22.0, vernierWorkpiece: 'ring', vernierLocked: false },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'Outside (Lower) Jaws', textAr: 'الفكان الخارجيان (السفليان)' },
      { id: 'b', textEn: 'Inside (Upper) Jaws', textAr: 'الفكان الداخليان (العلويان)' },
      { id: 'c', textEn: 'Tail Depth Probe', textAr: 'قضيب قياس العمق الخلفي' },
      { id: 'd', textEn: 'Locking Thumb Screw', textAr: 'مسمار التثبيت' },
    ],
    correctOptionId: 'b',
    proofState: { vernierMm: 26.0, vernierWorkpiece: 'ring', vernierLocked: true },
    proofCamera: 'overview',
    proofLabelEn: 'Inspect Inner Ring on Upper Jaws',
    proofLabelAr: 'شاهد قياس الحلقة بالفكين الداخليين',
    solutionStepsEn: [
      'Lower jaws clamp external widths/diameters.',
      'Upper Inside Jaws expand inside hollow rings/bores to read internal diameter directly.',
      'The tail Depth Probe measures blind hole depths.',
    ],
    solutionStepsAr: [
      'الفكان السفليان للقطر الخارجي، بينما الفكان العلويان للقطر الداخلي للحلقات والأنابيب.',
      'أما القضيب الخلفي (Depth Probe) فيُستخدم لقياس عمق الثقوب.',
    ],
    deepTakeawayEn:
      'One Vernier Caliper replaces three separate tools: external gauge (lower jaws), bore gauge (upper jaws), and depth gauge (tail rod).',
    deepTakeawayAr:
      'القدمة ذات الورنية 3 أجهزة في جهاز واحد: قياس خارجي + قياس داخلي + قياس عمق.',
  },

  // =========================================================================
  // 01-B · MICROMETER SCREW GAUGE (6 Questions)
  // =========================================================================
  {
    id: 'q_m_halftrap',
    experimentId: 'micrometer',
    kind: 'numeric',
    category: 'reading',
    difficulty: 'exam',
    titleEn: 'The Classic 0.50 mm Half-Tick Trap',
    promptEn: 'Read the steel ball diameter on the 3D Micrometer (in mm) — inspect BELOW the datum line carefully!',
    promptAr: 'اقرأ قطر الكرة الفولاذية على الميكرومتر بالمليمتر (mm) — ركّز جداً أسفل الخط المرجعي!',
    hintEn: 'Count whole mm above (7), check if the lower 0.50 mm tick is visible (YES = 7.50), then add Thimble × 0.01.',
    hintAr: 'اقرأ المليمترات العلوية (7)، هل شرطة الـ 0.5 السفلية ظاهرة؟ نعم (7.50) + شرطة الجلبة × 0.01.',
    unit: 'mm',
    expectedValue: 7.72,
    tolerancePercent: 1.0,
    trapKind: 'micro_half_mm',
    applyState: { micrometerMm: 7.72, micrometerSample: 'ball', micrometerLocked: true },
    preferredCamera: 'closeup',
    solutionStepsEn: [
      'Upper Sleeve whole mm = 7.00 mm',
      'Lower 0.50 mm half-tick IS visible past 7 ⇒ Sleeve = 7.50 mm',
      'Thimble reading = 22 × 0.01 = 0.22 mm',
      'Total = 7.50 + 0.22 = 7.72 mm',
    ],
    solutionStepsAr: [
      'التدريج العلوي = 7.00 mm + شرطة سفلية ظاهرة 0.50 mm = 7.50 mm',
      'قراءة الجلبة الدوارة = 22 × 0.01 = 0.22 mm',
      'القراءة النهائية = 7.50 + 0.22 = 7.72 mm',
    ],
    deepTakeawayEn:
      'This exact 0.50 mm half-tick is the #1 reason students lose marks on Micrometer exams. Always ask: "Is the bottom half-tick peeking out?"',
    deepTakeawayAr:
      'شرطة الـ 0.50 mm السفلية هي أشهر فخ في امتحان العملي! دايماً اسأل نفسك قبل ما تجمع: هل فيه شرطة سفلية بعد آخر مليمتر كامل؟',
  },
  {
    id: 'q_m_nohalf',
    experimentId: 'micrometer',
    kind: 'numeric',
    category: 'reading',
    difficulty: 'core',
    titleEn: 'Iron Wire Diameter (No Half-Tick)',
    promptEn: 'Read the iron wire diameter clamped in the 3D Micrometer (in mm):',
    promptAr: 'اقرأ قطر السلك الحديدي المحصور في الميكرومتر بالمليمتر (mm):',
    hintEn: 'Upper sleeve shows 4 mm and NO lower half-tick is visible after 4. Read the thimble line.',
    hintAr: 'التدريج العلوي يظهر 4 mm ولا توجد شرطة سفلية بعد الـ 4 — أضف قراءة الجلبة مباشرة.',
    unit: 'mm',
    expectedValue: 4.36,
    tolerancePercent: 1.2,
    trapKind: 'micro_half_mm',
    applyState: { micrometerMm: 4.36, micrometerSample: 'wire', micrometerLocked: true },
    preferredCamera: 'closeup',
    solutionStepsEn: [
      'Upper Sleeve whole mm = 4.00 mm (lower 4.5 mm mark NOT visible)',
      'Thimble reading = 36 × 0.01 = 0.36 mm',
      'Total = 4.00 + 0.36 = 4.36 mm',
    ],
    solutionStepsAr: [
      'التدريج العلوي = 4.00 mm (لا توجد شرطة سفلية ظاهرة)',
      'قراءة الجلبة = 36 × 0.01 = 0.36 mm',
      'القراءة الكلية = 4.36 mm',
    ],
    deepTakeawayEn:
      'Because 36 is close to 50, the thimble bevel is nearing 4.50 mm — once it passes 0 again, the lower 4.5 mm tick will appear!',
    deepTakeawayAr:
      'لأن الجلبة عند 36 (قبل الـ 50)، لسه ما كملناش نص مليمتر — بمجرد ما تعدي الصفر تاني هتظهر شرطة الـ 4.5 mm.',
  },
  {
    id: 'q_m_thinwire',
    experimentId: 'micrometer',
    kind: 'numeric',
    category: 'reading',
    difficulty: 'challenge',
    titleEn: 'Sub-Millimeter Thin Wire (0.50+ Trap)',
    promptEn: 'This thin iron wire is under 1 mm! Read its exact diameter on the Micrometer (in mm):',
    promptAr: 'هذا السلك الرفيع أقل من 1 mm! اقرأ قطره بدقة على الميكرومتر بالمليمتر (mm):',
    hintEn: 'Whole mm is 0, check whether the 0.50 mm mark after 0 is visible, then add the thimble value!',
    hintAr: 'المليمترات الكاملة 0، شوف هل شرطة 0.50 mm السفلية ظاهرة بعد الصفر واجمع عليها الجلبة!',
    unit: 'mm',
    expectedValue: 0.78,
    tolerancePercent: 2.0,
    trapKind: 'micro_half_mm',
    applyState: { micrometerMm: 0.78, micrometerSample: 'wire', micrometerLocked: true },
    preferredCamera: 'closeup',
    solutionStepsEn: [
      'Upper whole mm = 0.00 mm',
      'Lower 0.50 mm mark IS visible ⇒ Sleeve = 0.50 mm',
      'Thimble division = 28 × 0.01 = 0.28 mm',
      'Total = 0.50 + 0.28 = 0.78 mm',
    ],
    solutionStepsAr: [
      'المليمترات العلوية = 0.00 mm',
      'الشرطة السفلية 0.50 mm ظاهرة بوضوح',
      'قراءة الجلبة = 28 × 0.01 = 0.28 mm ⇒ المجموع = 0.78 mm',
    ],
    deepTakeawayEn:
      'A Vernier Caliper (0.05 mm) could only guess 0.75 or 0.80 mm here — the Micrometer resolves down to 0.01 mm (5× finer!).',
    deepTakeawayAr:
      'القدمة ذات الورنية دقتها 0.05 mm فقط، بينما الميكرومتر أدق 5 مرات (0.01 mm) ولذلك نستخدمه للأسلاك الرفيعة.',
  },
  {
    id: 'q_m_task',
    experimentId: 'micrometer',
    kind: 'interact',
    category: 'hands_on',
    difficulty: 'core',
    titleEn: '3D Bench Mission: Expose 7.50 mm',
    promptEn: 'Select Metal Plate, rotate the 3D Micrometer to exactly 7.50 mm (watch the lower 0.5 mm tick appear!), and lock the lever.',
    promptAr: 'مهمة عملية على الـ 3D: اختَر الصفيحة المعدنية (Metal Plate)، لف الميكرومتر حتى 7.50 mm بالضبط، وثبّت القفل.',
    hintEn: 'Click Metal Plate, use the slider or ±0.50 / ±0.01 ratchet buttons to reach 7.50 mm, then click the Lock icon.',
    hintAr: 'اختَر Metal Plate واضبط القراءة على 7.50 mm بأزرار السقاطة أو المنزلق ثم اضغط أيقونة القفل.',
    applyState: { micrometerMm: 6.2, micrometerSample: 'wire', micrometerLocked: false },
    preferredCamera: 'closeup',
    interactRules: [
      {
        field: 'micrometerSample',
        expectedEquals: 'plate',
        labelEn: 'Specimen set to Metal Plate',
        labelAr: 'اختيار عينة Metal Plate',
      },
      {
        field: 'micrometerMm',
        expectedNumber: 7.5,
        tolerance: 0.05,
        labelEn: 'Spindle set to 7.50 mm (±0.05)',
        labelAr: 'ضبط الميكرومتر على 7.50 mm',
      },
      {
        field: 'micrometerLocked',
        expectedEquals: true,
        labelEn: 'Lock lever engaged',
        labelAr: 'تفعيل ذراع القفل',
      },
    ],
    solutionStepsEn: [
      'Choose Metal Plate in the Specimen bar.',
      'Adjust thimble to 7.50 mm — notice Thimble lands on 00 right as the lower 7.5 mm tick appears!',
      'Engage the Lock button.',
    ],
    solutionStepsAr: [
      'اختر Metal Plate من أزرار العينات.',
      'اضبط الجلبة على 7.50 mm ولاحظ ظهور الشرطة السفلية مع الصفر على الجلبة.',
      'اضغط على زر القفل.',
    ],
    deepTakeawayEn:
      'Every time the Thimble crosses 00, you moved exactly one Pitch (0.50 mm) — alternating between an upper whole-mm tick and a lower half-mm tick.',
    deepTakeawayAr:
      'كل لفة كاملة للجلبة (من 00 لـ 00) تحرك العمود خطوة واحدة = 0.50 mm، فمرة تظهر شرطة علوية ومرة شرطة سفلية!',
  },
  {
    id: 'q_m_concept',
    experimentId: 'micrometer',
    kind: 'mcq',
    category: 'concept',
    difficulty: 'exam',
    titleEn: 'Screw Pitch & Revolutions',
    promptEn: 'How many FULL 360° rotations of the Micrometer thimble are required to advance the spindle by 1.00 mm?',
    promptAr: 'كم دورة كاملة (360°) يجب تدوير الجلبة الدوارة لتحريك عمود القياس مسافة 1.00 mm؟',
    hintEn: 'Recall the screw pitch: 1 full turn (50 divisions × 0.01 mm) advances 0.50 mm.',
    hintAr: 'تذكر خطوة اللولب (Pitch): اللفة الكاملة الواحدة (50 شرطة × 0.01) تساوي 0.50 mm.',
    applyState: { micrometerMm: 7.0, micrometerSample: 'plate', micrometerLocked: false },
    preferredCamera: 'closeup',
    options: [
      { id: 'a', textEn: '1 full rotation (Pitch = 1.00 mm)', textAr: 'دورة واحدة كاملة' },
      { id: 'b', textEn: '2 full rotations (Pitch = 0.50 mm per turn)', textAr: 'دورتان كاملتان (لأن اللفة = 0.50 mm)' },
      { id: 'c', textEn: '5 full rotations', textAr: '5 دورات كاملة' },
      { id: 'd', textEn: '50 full rotations', textAr: '50 دورة كاملة' },
    ],
    correctOptionId: 'b',
    proofState: { micrometerMm: 8.0, micrometerSample: 'plate', micrometerLocked: false },
    proofCamera: 'closeup',
    proofLabelEn: 'Advance +1.00 mm (+2 Turns) on 3D',
    proofLabelAr: 'شاهد تحرك +1.00 mm (دورتين) على الـ 3D',
    solutionStepsEn: [
      'Pitch = 0.50 mm per revolution (50 divisions × 0.01 mm).',
      'Therefore 1.00 mm requires 1.00 / 0.50 = 2 full revolutions.',
    ],
    solutionStepsAr: [
      'اللفة الكاملة الواحدة تحرك العمود 0.50 mm (50 قسم × 0.01 mm).',
      'إذن لتحريك 1.00 mm نحتاج دورتين كاملتين (2 revolutions).',
    ],
    deepTakeawayEn:
      'That 2-turns-per-millimeter geometry is the EXACT reason a micrometer sleeve needs the lower 0.5 mm ticks — without them, you could never tell Turn 1 from Turn 2!',
    deepTakeawayAr:
      'السبب الفيزيائي لوجود التدريج السفلي (0.5 mm) هو إن اللفة بـ 0.5 mm فقط — فلولاه مش هنعرف إحنا في اللفة الأولى ولا التانية!',
  },
  {
    id: 'q_m_viva',
    experimentId: 'micrometer',
    kind: 'mcq',
    category: 'viva',
    difficulty: 'core',
    titleEn: 'Oral Exam: Why the Ratchet Knob?',
    promptEn: 'Professor asks: "Why must you tighten the specimen using the small Ratchet Knob (3 clicks) instead of twisting the main Thimble?"',
    promptAr: 'سؤال شفوي مضمون: "لماذا نستخدم مقبض السقاطة الخلفي (Ratchet Knob - 3 تكات) بدلاً من لف الجلبة مباشرة؟"',
    hintEn: 'Think about what happens if two students squeeze a soft wire with different hand strength.',
    hintAr: 'فكّر ماذا يحدث لو ضغطت بقوة على سلك رفيع أو على سن اللولب الدقيق.',
    applyState: { micrometerMm: 0.29, micrometerSample: 'wire', micrometerLocked: false },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'It spins faster to save exam time', textAr: 'لأنه أسرع في اللف لتوفير الوقت' },
      { id: 'b', textEn: 'Its friction clutch limits torque for uniform pressure & prevents damage', textAr: 'يحتوي على كلتش يمنع الضغط الزائد ويضمن قياساً متكرراً بدون تلف' },
      { id: 'c', textEn: 'It changes the least count from 0.05 mm to 0.01 mm', textAr: 'لأنه يغير دقة الجهاز إلى 0.01 mm' },
      { id: 'd', textEn: 'It resets the zero error automatically', textAr: 'لأنه يصفر خطأ الصفر تلقائياً' },
    ],
    correctOptionId: 'b',
    solutionStepsEn: [
      'The Ratchet Knob has an internal slip clutch that clicks once contact pressure reaches a calibrated limit.',
      'This guarantees repeatable contact force and protects both delicate wires and precision screw threads.',
    ],
    solutionStepsAr: [
      'مقبض السقاطة به كلتش احتكاك (Friction Clutch) يفصل ويصدر تكة بمجرد ملامسة الجسم بضغط مناسب.',
      'يضمن ثبات ضغط القياس ويحمي اللولب والعينة من التشوه.',
    ],
    deepTakeawayEn:
      'Mention the words "Friction Clutch / constant measuring pressure / 3 clicks" in your oral exam for an instant full mark!',
    deepTakeawayAr:
      'لو قلت للدكتور في الشفوي "Friction clutch عشان يثبت ضغط القياس عند 3 تكات وميبوظش العينة" هتاخد الدرجة النهائية فوراً.',
  },

  // =========================================================================
  // 02 · HOOKE'S LAW (6 Questions)
  // =========================================================================
  {
    id: 'q_h_calc_k',
    experimentId: 'hooke',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'core',
    titleEn: 'Calculate Spring Constant k',
    promptEn: 'A 100 g mass stretches the steel spring from x₀ = 8.50 cm to x = 12.42 cm. Calculate spring constant k (in N/m):',
    promptAr: 'علّقنا كتلة 100 g على زنبرك (x₀ = 8.50 cm) فوصل المؤشر إلى 12.42 cm. احسب ثابت الزنبرك k بوحدة N/m:',
    hintEn: 'F_W = 0.100 × 9.8 = 0.98 N; Δx = (12.42 − 8.50) cm = 0.0392 m; k = F_W / Δx.',
    hintAr: 'F_W = 0.1 × 9.8 = 0.98 N، والاستطالة Δx بالمتر = (12.42 - 8.50) ÷ 100، ثم k = F_W / Δx.',
    unit: 'N/m',
    expectedValue: 25.0,
    tolerancePercent: 2.5,
    trapKind: 'hooke_units',
    applyState: { hookeSpringId: 'medium_steel', hookeMassGrams: 100 },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'Convert mass: m = 100 g = 0.100 kg  ⇒  F_W = 0.100 × 9.8 = 0.980 N',
      'Extension: Δx = 12.42 − 8.50 = 3.92 cm = 0.0392 m',
      'k = F_W / Δx = 0.980 / 0.0392 = 25.0 N/m',
    ],
    solutionStepsAr: [
      'الوزن F_W = 0.100 kg × 9.8 = 0.98 N',
      'الاستطالة Δx = 12.42 − 8.50 = 3.92 cm = 0.0392 m',
      'ثابت الزنبرك k = 0.98 / 0.0392 = 25.0 N/m',
    ],
    deepTakeawayEn:
      'k = 25 N/m means physically: it takes 25 Newtons of pulling force to stretch this spring by 1 full meter.',
    deepTakeawayAr:
      'المعنى الفيزيائي لـ k = 25 N/m هو إنك محتاج قوة 25 نيوتن عشان تشد الزنبرك ده مسافة متر كامل.',
  },
  {
    id: 'q_h_calc_dx',
    experimentId: 'hooke',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'exam',
    titleEn: 'Predict Spring Extension Δx',
    promptEn: 'On the Lab Soft Spring (k = 16.0 N/m), you hang m = 80 g (g = 9.8 m/s²). Predict the extension Δx (in cm):',
    promptAr: 'على زنبرك المعمل اللين (k = 16.0 N/m)، علّقنا كتلة 80 g. احسب مقدار الاستطالة Δx بالسنتيمتر (cm):',
    hintEn: 'Find F_W = 0.080 × 9.8 = 0.784 N, compute Δx = F_W / 16.0 in meters, then × 100 for cm!',
    hintAr: 'احسب F_W = 0.080 × 9.8 = 0.784 N، ثم Δx = F_W / 16 بالمتر، واضرب في 100 للتحويل لـ cm.',
    unit: 'cm',
    expectedValue: 4.9,
    tolerancePercent: 2.5,
    trapKind: 'hooke_units',
    applyState: { hookeSpringId: 'lab_manual', hookeMassGrams: 80 },
    preferredCamera: 'closeup',
    solutionStepsEn: [
      'F_W = 0.080 kg × 9.8 m/s² = 0.784 N',
      'Δx = F_W / k = 0.784 / 16.0 = 0.049 m = 4.90 cm',
    ],
    solutionStepsAr: [
      'F_W = 0.080 × 9.8 = 0.784 N',
      'Δx = 0.784 / 16.0 = 0.049 m = 4.90 cm',
    ],
    deepTakeawayEn:
      'Notice linearity: every +20 g added to this spring adds the exact same ~1.225 cm step — that constant step IS Hooke\'s Law!',
    deepTakeawayAr:
      'الخطية معناها إن كل زيادة ثابتة 20 g بتزود الطول بنفس المقدار بالظبط (~1.225 cm) طول ما إحنا داخل حد المرونة.',
  },
  {
    id: 'q_h_calc_force',
    experimentId: 'hooke',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'core',
    titleEn: 'Weight Force at Max Load',
    promptEn: 'At the maximum lab manual load m = 160 g (g = 9.8 m/s²), what is the downward gravitational weight force F_W (in Newtons)?',
    promptAr: 'عند أقصى حمل في جدول المعمل m = 160 g (حيث g = 9.8 m/s²)، كم تكون قوة الوزن F_W بوحدة النيوتن (N)؟',
    hintEn: 'Convert 160 g to kilograms (÷ 1000) then multiply by 9.8.',
    hintAr: 'حوّل 160 g إلى كيلوجرام بالقسمة على 1000 ثم اضرب في 9.8.',
    unit: 'N',
    expectedValue: 1.568,
    tolerancePercent: 2.0,
    trapKind: 'hooke_units',
    applyState: { hookeSpringId: 'lab_manual', hookeMassGrams: 160 },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'm = 160 g = 0.160 kg',
      'F_W = m · g = 0.160 × 9.8 = 1.568 N',
    ],
    solutionStepsAr: [
      'm = 160 g = 0.160 kg',
      'F_W = 0.160 × 9.8 = 1.568 N',
    ],
    deepTakeawayEn:
      'Mass (kg) is not Force (N)! Always multiply mass in kg by g = 9.8 m/s² before plotting the vertical Force axis.',
    deepTakeawayAr:
      'الكتلة (kg) غير القوة (N)! لازم دايماً تضرب الكتلة بالكيلوجرام في 9.8 عشان تحصل على محور القوة الرأسي.',
  },
  {
    id: 'q_h_task',
    experimentId: 'hooke',
    kind: 'interact',
    category: 'hands_on',
    difficulty: 'core',
    titleEn: '3D Bench Mission: Stiff Brass Comparison',
    promptEn: 'Switch to the Stiff Brass spring (k = 40 N/m) and stack weights to exactly 100 g so you can observe its small extension.',
    promptAr: 'مهمة عملية على الـ 3D: بدّل إلى الزنبرك النحاسي الصلب (Stiff Brass k=40) وعلّق أوزان لحد 100 g بالضبط.',
    hintEn: 'Click "Stiff Brass (k=40)" then use Add/Remove 20 g buttons until Force shows 100 g.',
    hintAr: 'اضغط على زر Stiff Brass (k=40) ثم أضف أو أزل أثقال 20 g حتى تصل إلى 100 g.',
    applyState: { hookeSpringId: 'lab_manual', hookeMassGrams: 40 },
    preferredCamera: 'overview',
    interactRules: [
      {
        field: 'hookeSpringId',
        expectedEquals: 'stiff_brass',
        labelEn: 'Stiff Brass spring selected',
        labelAr: 'اختيار الزنبرك النحاسي الصلب',
      },
      {
        field: 'hookeMassGrams',
        expectedNumber: 100,
        tolerance: 0.5,
        labelEn: 'Hanging mass = 100 g',
        labelAr: 'الكتلة المعلّقة = 100 g',
      },
    ],
    solutionStepsEn: [
      'Select "Stiff Brass (k=40)".',
      'Adjust weights to 100 g — observe Δx drops to just 2.45 cm!',
    ],
    solutionStepsAr: [
      'اختر Stiff Brass (k=40).',
      'اضبط الوزن على 100 g ولاحظ كيف قلت الاستطالة إلى 2.45 cm فقط.',
    ],
    deepTakeawayEn:
      'Higher k = stiffer coil = steeper slope on the F vs Δx graph = less stretch under the same load!',
    deepTakeawayAr:
      'كل ما زاد ثابت الزنبرك k، زادت صلابته وزاد ميل الخط البياني وقلّت استطالته لنفس الوزن.',
  },
  {
    id: 'q_h_concept',
    experimentId: 'hooke',
    kind: 'mcq',
    category: 'concept',
    difficulty: 'exam',
    titleEn: 'Predict Stiffness Effect on Slope',
    promptEn: 'If we plot F_W (Y-axis) vs Δx (X-axis) for BOTH the Lab Soft spring (k=16) and Stiff Brass spring (k=40), which line is STEEPER?',
    promptAr: 'لو رسمنا العلاقة بين F_W (رأسي) و Δx (أفقي) للزنبرك اللين (k=16) والنحاسي الصلب (k=40)، أي خط ميله أكبر (أكثر انحداراً)؟',
    hintEn: 'Slope = ΔF / Δx = k. Larger k means larger slope!',
    hintAr: 'تذكر أن الميل (Slope) = k. إذن الأكبر في k ميله أكبر!',
    applyState: { hookeSpringId: 'lab_manual', hookeMassGrams: 100 },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'Lab Soft spring (k = 16 N/m) because it stretches more', textAr: 'الزنبرك اللين (k=16) لأنه يستطيل أكثر' },
      { id: 'b', textEn: 'Stiff Brass spring (k = 40 N/m) because Slope = k', textAr: 'الزنبرك النحاسي الصلب (k=40) لأن الميل = k' },
      { id: 'c', textEn: 'Both have the exact same slope because g is constant', textAr: 'الاثنين نفس الميل لأن عجلة الجاذبية ثابتة' },
      { id: 'd', textEn: 'Neither is a straight line', textAr: 'العلاقة ليست خطية أصلاً' },
    ],
    correctOptionId: 'b',
    proofState: { hookeSpringId: 'stiff_brass', hookeMassGrams: 100 },
    proofCamera: 'overview',
    proofLabelEn: 'Watch Stiff Spring (k=40) on 3D',
    proofLabelAr: 'شاهد الزنبرك الصلب (k=40) على الـ 3D',
    solutionStepsEn: [
      'Since F_W = k · Δx, the slope of F_W vs Δx is directly k.',
      '40 N/m > 16 N/m ⇒ Stiff Brass rises 2.5× steeper per meter of stretch.',
    ],
    solutionStepsAr: [
      'من القانون F_W = k · Δx، ميل الخط المستقيم يساوي k مباشرة.',
      'بما أن 40 أكبر من 16، فالزنبرك الصلب خطه أكثر انحداراً بـ 2.5 مرة.',
    ],
    deepTakeawayEn:
      'Watch out if an exam swaps axes (Δx on Y, F on X)! Then Slope = 1/k, so the softer spring looks steeper!',
    deepTakeawayAr:
      'خلي بالك لو الامتحان عكس المحاور (Δx رأسي و F أفقي): ساعتها الميل = 1/k ويبقى k = 1/Slope!',
  },
  {
    id: 'q_h_viva',
    experimentId: 'hooke',
    kind: 'mcq',
    category: 'viva',
    difficulty: 'core',
    titleEn: 'Oral Exam: Why Subtract x₀?',
    promptEn: 'Professor asks: "Why must we plot F_W against Δx = x_n − x₀ instead of plotting against raw ruler reading x_n?"',
    promptAr: 'سؤال شفوي من الدكتور: "ليه بنرسم القوة F_W مع الاستطالة Δx = x_n − x₀ ومش مع قراءة المسطرة المباشرة x_n؟"',
    hintEn: 'When mass m = 0, F_W = 0, but x_n is already ~9 cm (the spring\'s unstretched position).',
    hintAr: 'عندما تكون الكتلة صفر، القوة صفر، لكن المؤشر واقف عند 9 cm — إذن الخط مش هيمر بنقطة الأصل!',
    applyState: { hookeSpringId: 'lab_manual', hookeMassGrams: 0 },
    preferredCamera: 'closeup',
    options: [
      { id: 'a', textEn: 'Because x_n is measured in millimeters', textAr: 'لأن x_n تُقاس بالمليمتر' },
      { id: 'b', textEn: 'So the graph represents true stretch starting from (0,0) and satisfies F = k·Δx', textAr: 'عشان نمثل الاستطالة الحقيقية فقط ويمر الخط بنقطة الأصل (0,0) حسب F = k·Δx' },
      { id: 'c', textEn: 'Because x₀ increases with gravity', textAr: 'لأن x₀ تزيد مع الجاذبية' },
      { id: 'd', textEn: 'To double the value of k', textAr: 'لمضاعفة قيمة ثابت الزنبرك' },
    ],
    correctOptionId: 'b',
    solutionStepsEn: [
      'Hooke\'s Law relates force to DEFORMATION (Δx = x_n − x₀), not ruler height.',
      'Subtracting x₀ removes the arbitrary ruler offset so the line passes cleanly through (0, 0).',
    ],
    solutionStepsAr: [
      'قانون هوك يربط القوة بمقدار الاستطالة Δx وليس بمكان المسطرة.',
      'طرح x₀ يزيل القراءة الابتدائية فيمر الخط المستقيم بنقطة الأصل (0,0).',
    ],
    deepTakeawayEn:
      'Bonus fact: if you ever exceed the spring\'s Elastic Limit, the straight line curves and the spring permanently deforms!',
    deepTakeawayAr:
      'معلومة إضافية للشفوي: لو تجاوزت حد المرونة (Elastic Limit) ينحني الخط ويفقد الزنبرك قدرته على الرجوع لطوله الأصلي.',
  },

  // =========================================================================
  // 03 · SIMPLE PENDULUM (6 Questions)
  // =========================================================================
  {
    id: 'q_p_period86',
    experimentId: 'pendulum',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'core',
    titleEn: 'Lab Sheet Period at L = 86 cm',
    promptEn: 'The 3D pendulum is set to the exact lab sheet length L = 86 cm (g = 9.81 m/s²). Calculate period T (in seconds):',
    promptAr: 'البندول مضبوط على طول شيت المعمل L = 86 cm (و g = 9.81 m/s²). احسب الزمن الدوري T بالثانية:',
    hintEn: 'Convert 86 cm → 0.86 m first, then T = 2π √(0.86 / 9.81).',
    hintAr: 'حوّل 86 cm إلى 0.86 m أولاً، ثم عوّض في T = 2π √(0.86 / 9.81).',
    unit: 's',
    expectedValue: 1.86,
    tolerancePercent: 2.5,
    trapKind: 'pendulum_ten_osc',
    applyState: { pendulumLengthCm: 86, pendulumMassGrams: 40, pendulumRunning: true },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'L = 86 cm = 0.86 m',
      'T = 2 × 3.1416 × √(0.86 / 9.81) = 6.2832 × 0.2961 = 1.86 s',
    ],
    solutionStepsAr: [
      'L = 86 cm = 0.86 m',
      'T = 2π √(0.86 / 9.81) = 1.86 s',
    ],
    deepTakeawayEn:
      'One complete oscillation means Left → Right → back to Left (the full round trip!).',
    deepTakeawayAr:
      'الذبذبة الكاملة (1 Oscillation) معناها رحلة ذهاب وعودة كاملة: من اليمين لليسار ثم الرجوع لنفس النقطة!',
  },
  {
    id: 'q_p_t10',
    experimentId: 'pendulum',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'exam',
    titleEn: 'Stopwatch Time for 10 Oscillations',
    promptEn: 'The thread is extended to L = 100 cm (1.00 m). What total stopwatch time t₁₀ (in seconds) should you record for 10 oscillations?',
    promptAr: 'تم تطويل الخيط إلى L = 100 cm (متر كامل). كم ستقرأ ساعة الإيقاف t₁₀ بالثانية لـ 10 ذبذبات كاملة؟',
    hintEn: 'First find T = 2π √(1.00 / 9.81) ≈ 2.006 s, then multiply by 10!',
    hintAr: 'احسب أولاً T لذبذبة واحدة عند L = 1 m (حوالي 2.006 s) ثم اضرب في 10.',
    unit: 's',
    expectedValue: 20.06,
    tolerancePercent: 2.5,
    trapKind: 'pendulum_ten_osc',
    applyState: { pendulumLengthCm: 100, pendulumMassGrams: 40, pendulumRunning: true },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'L = 1.00 m ⇒ T = 2π √(1.00 / 9.81) = 2.006 s',
      't₁₀ = 10 × T = 20.06 s',
    ],
    solutionStepsAr: [
      'عند L = 1.00 m يكون T = 2.006 s',
      'زمن 10 ذبذبات: t₁₀ = 10 × 2.006 = 20.06 s',
    ],
    deepTakeawayEn:
      'Fun physics fact: a 1-meter pendulum has T ≈ 2.0 s — so each half-swing takes ~1 second (that\'s why grandfather clocks use ~1 m pendulums!).',
    deepTakeawayAr:
      'معلومة جميلة للتأكد في الامتحان: البندول اللي طوله 1 متر زمنه الدوري دايماً ≈ 2 ثانية، يعني 10 ذبذبات ≈ 20 ثانية!',
  },
  {
    id: 'q_p_gravity',
    experimentId: 'pendulum',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'challenge',
    titleEn: 'Extract Gravity g From T²–L Slope',
    promptEn: 'From your T² vs L graph (L in meters), the measured slope is ΔT² / ΔL = 4.024 s²/m. Compute gravitational acceleration g (in m/s²):',
    promptAr: 'من الرسم البياني لـ T² مقابل L (بالمتر)، وجدت الميل Slope = 4.024 s²/m. احسب عجلة الجاذبية g بوحدة m/s²:',
    hintEn: 'Since T² = (4π² / g) · L, we have Slope = 4π² / g ⇒ g = 4π² / Slope (4π² ≈ 39.478).',
    hintAr: 'بما أن T² = (4π² / g) · L فإن الميل = 4π² / g، إذن g = 39.478 / Slope.',
    unit: 'm/s²',
    expectedValue: 9.81,
    tolerancePercent: 2.5,
    trapKind: 'pendulum_t_squared',
    applyState: { pendulumLengthCm: 86, pendulumMassGrams: 40, pendulumRunning: true },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'Square both sides of T = 2π√(L/g) ⇒ T² = (4π² / g) · L',
      'Slope = 4π² / g = 4.024 s²/m',
      'g = 4π² / 4.024 = 39.478 / 4.024 = 9.81 m/s²',
    ],
    solutionStepsAr: [
      'بتربيع الطرفين: T² = (4π² / g) · L',
      'الميل = 4π² / g = 4.024',
      'g = 39.478 / 4.024 = 9.81 m/s² (وانتبه إن الوحدة m/s² مش g/cm² زي الخطأ المطبعي في الشيت!)',
    ],
    deepTakeawayEn:
      'Squaring T turns a curved √L graph into a clean straight line T² ∝ L so you can extract g from a single slope!',
    deepTakeawayAr:
      'الهدف من رسم T² (مش T) مع L هو تحويل المنحنى الجذري لخط مستقيم سهل نجيب منه الميل ونحسب g بدقة.',
  },
  {
    id: 'q_p_task',
    experimentId: 'pendulum',
    kind: 'interact',
    category: 'hands_on',
    difficulty: 'core',
    titleEn: '3D Bench Mission: Prove Mass Invariance',
    promptEn: 'Set the 3D Pendulum to L = 86 cm, double the bob mass to 80 g, and keep it swinging to verify T stays 1.860 s!',
    promptAr: 'مهمة عملية على الـ 3D: اضبط طول الخيط على 86 cm، ضاعف الكتلة إلى 80 g، واتركه يتأرجح لتتأكد أن T ثابت 1.860 s!',
    hintEn: 'Click "86 cm (Lab Sheet)", click "80g", and make sure the pendulum is released (swinging).',
    hintAr: 'اضغط "86 cm (Lab Sheet)" ثم اختَر "80g" وتأكد أن البندول يتحرك.',
    applyState: { pendulumLengthCm: 60, pendulumMassGrams: 40, pendulumRunning: false },
    preferredCamera: 'overview',
    interactRules: [
      {
        field: 'pendulumLengthCm',
        expectedNumber: 86,
        tolerance: 1,
        labelEn: 'Thread length L = 86 cm',
        labelAr: 'طول الخيط L = 86 cm',
      },
      {
        field: 'pendulumMassGrams',
        expectedNumber: 80,
        tolerance: 0.5,
        labelEn: 'Bob mass doubled to 80 g',
        labelAr: 'مضاعفة الكتلة إلى 80 g',
      },
      {
        field: 'pendulumRunning',
        expectedEquals: true,
        labelEn: 'Pendulum swinging freely',
        labelAr: 'ترك البندول يتأرجح بحرية',
      },
    ],
    solutionStepsEn: [
      'Set L = 86 cm using the slider or shortcut button.',
      'Select 80g mass and click Release.',
      'Observe the LCD Period stays locked at 1.860 s!',
    ],
    solutionStepsAr: [
      'اضبط L = 86 cm ثم اختر كتلة 80g واضغط Release.',
      'لاحظ بقاء الزمن الدوري 1.860 s تماماً بدون تغيير!',
    ],
    deepTakeawayEn:
      'Gravity pulls a 2× heavier bob with 2× more force, but it also has 2× more inertia to accelerate — the two effects cancel identically!',
    deepTakeawayAr:
      'الجاذبية تشد الكتلة الأثقل بضعف القوة لكن القصور الذاتي للكتلة أيضاً الضعف، فيلغيان بعضهما ويبقى T ثابتاً!',
  },
  {
    id: 'q_p_concept',
    experimentId: 'pendulum',
    kind: 'mcq',
    category: 'concept',
    difficulty: 'exam',
    titleEn: 'Predict: Quadruple the Length',
    promptEn: 'If you make a pendulum 4× LONGER (e.g. from 25 cm to 100 cm), what happens to its oscillation period T?',
    promptAr: 'لو زوّدنا طول خيط البندول 4 أضعاف (مثلاً من 25 cm إلى 100 cm)، ماذا يحدث للزمن الدوري T؟',
    hintEn: 'Look at the square root in T = 2π √(L / g): what is √4?',
    hintAr: 'بص على الجذر التربيعي في القانون T = 2π √(L / g): كم يساوي √4؟',
    applyState: { pendulumLengthCm: 50, pendulumMassGrams: 40, pendulumRunning: true },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'T increases 4× (linear with L)', textAr: 'يزداد 4 أضعاف' },
      { id: 'b', textEn: 'T doubles (2× slower, because √4 = 2)', textAr: 'يتضاعف مرتين فقط (2× لأن √4 = 2)' },
      { id: 'c', textEn: 'T drops in half (2× faster)', textAr: 'يقل للنصف' },
      { id: 'd', textEn: 'T stays unchanged', textAr: 'لا يتغير' },
    ],
    correctOptionId: 'b',
    proofState: { pendulumLengthCm: 100, pendulumMassGrams: 40, pendulumRunning: true },
    proofCamera: 'overview',
    proofLabelEn: 'Watch Longer Thread Swing Slower on 3D',
    proofLabelAr: 'شاهد تباطؤ التأرجح عند 100 cm على الـ 3D',
    solutionStepsEn: [
      'T ∝ √L.',
      'When L → 4L, T_new = √4 · T = 2T (doubles!).',
    ],
    solutionStepsAr: [
      'العلاقة T ∝ √L.',
      'عند مضاعفة الطول 4 مرات يصبح T_new = √4 × T = 2T (الضعف).',
    ],
    deepTakeawayEn:
      'Longer pendulum = slower swing (larger T), shorter pendulum = faster swing (smaller T), scaling with √L.',
    deepTakeawayAr:
      'خيط أطول = حركة أبطأ (T أكبر)، خيط أقصر = حركة أسرع (T أصغر) بنسبة الجذر التربيعي للطول.',
  },
  {
    id: 'q_p_viva',
    experimentId: 'pendulum',
    kind: 'mcq',
    category: 'viva',
    difficulty: 'core',
    titleEn: 'Oral Exam: Why Time 10 Oscillations?',
    promptEn: 'Professor asks: "Why do we time 10 oscillations (t₁₀) and divide by 10 instead of timing just 1 oscillation?"',
    promptAr: 'سؤال شفوي مؤكد 100%: "ليه بنقيس زمن 10 ذبذبات ونقسم على 10 بدل ما نقيس ذبذبة واحدة بس؟"',
    hintEn: 'Suppose your finger has a ±0.2 s reaction error on the stopwatch button. Compare ±0.2 / 1 vs ±0.2 / 10!',
    hintAr: 'لو خطأ رد فعل إيدك على ساعة الإيقاف ±0.2 ثانية، لما نقسمه على 10 بيقل لعُشر القيمة (±0.02 s)!',
    applyState: { pendulumLengthCm: 86, pendulumMassGrams: 40, pendulumRunning: true },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'Because the pendulum takes 10 swings to reach full speed', textAr: 'لأن البندول يحتاج 10 ذبذبات ليصل لسرعته' },
      { id: 'b', textEn: 'To divide human stopwatch reaction-time error by 10', textAr: 'لتقليل خطأ رد الفعل البشري في ساعة الإيقاف بنسبة 10 أضعاف' },
      { id: 'c', textEn: 'To eliminate the effect of bob mass m', textAr: 'لإلغاء تأثير كتلة البندول' },
      { id: 'd', textEn: 'Because the digital stopwatch only reads above 10 seconds', textAr: 'لأن ساعة الإيقاف لا تقرأ أقل من 10 ثوانٍ' },
    ],
    correctOptionId: 'b',
    solutionStepsEn: [
      'Human start/stop reaction error δt ≈ 0.2 s is fixed per measurement.',
      'Timing 10 oscillations spreads that error over 10 periods: δT = δt / 10 ≈ 0.02 s!',
    ],
    solutionStepsAr: [
      'خطأ رد الفعل البشري عند ضغط وإيقاف الساعة ثابت تقريباً (~0.2 s).',
      'قياس 10 ذبذبات يوزع هذا الخطأ على 10 فيصبح الخطأ في T الواحدة 0.02 s فقط!',
    ],
    deepTakeawayEn:
      'Second oral bonus: always keep release angle small (< 20°) so sin θ ≈ θ holds and the motion stays true Simple Harmonic Motion!',
    deepTakeawayAr:
      'تذكير شفوي تاني: لازم زاوية الإزاحة تكون صغيرة (أقل من 20°) عشان يتحقق التقريب sin θ ≈ θ.',
  },

  // =========================================================================
  // 04 · DIELECTRIC CONSTANT (6 Questions)
  // =========================================================================
  {
    id: 'q_d_glass',
    experimentId: 'dielectric',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'exam',
    titleEn: 'Compute Glass Dielectric Constant k',
    promptEn: 'Circular plates have D = 200 mm, gap d = 2.5 mm, and meter reads C = 0.668 nF. Calculate dielectric constant k:',
    promptAr: 'لوحا المكثف بقطر D = 200 mm وسمك العازل d = 2.5 mm وقراءة الأفوميتر C = 0.668 nF. احسب ثابت العزل k:',
    hintEn: 'A = π(0.10)² = 0.031416 m²; k = (C × 10⁻⁹ × d × 10⁻³) / (8.854 × 10⁻¹² × A).',
    hintAr: 'احسب A = π(0.10)² = 0.031416 m² ثم عوّض في k = (C·d) / (ε₀·A) مع تحويل nF و mm!',
    unit: 'k',
    expectedValue: 6.0,
    tolerancePercent: 3.0,
    trapKind: 'dielectric_units',
    applyState: {
      dielectricMaterialId: 'glass',
      dielectricInserted: true,
      capacitorDiameterMm: 200,
      capacitorSeparationMm: 2.5,
      showElectricField: true,
    },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'r = 200 / 2 = 100 mm = 0.10 m  ⇒  A = π(0.10)² = 0.031416 m²',
      'C · d = (0.668 × 10⁻⁹) × (2.5 × 10⁻³) = 1.670 × 10⁻¹²',
      'ε₀ · A = (8.854 × 10⁻¹²) × 0.031416 = 2.782 × 10⁻¹³',
      'k = 1.670 × 10⁻¹² / 2.782 × 10⁻¹³ = 6.00 (Optical Glass)',
    ],
    solutionStepsAr: [
      'نصف القطر r = 0.10 m ⇒ المساحة A = π(0.10)² = 0.031416 m²',
      'البسط C·d = 0.668×10⁻⁹ × 2.5×10⁻³ = 1.67×10⁻¹²',
      'المقام ε₀·A = 8.854×10⁻¹² × 0.031416 = 2.782×10⁻¹³',
      'ثابت العزل k = 6.00 (زجاج بصري)',
    ],
    deepTakeawayEn:
      'Power-of-10 shortcut: (nF × mm) = 10⁻⁹ × 10⁻³ = 10⁻¹², which cancels cleanly with ε₀ = 8.854 × 10⁻¹²!',
    deepTakeawayAr:
      'اختصار عبقري للامتحان: 10⁻⁹ (النانو) × 10⁻³ (الملي) = 10⁻¹²، بتطير مباشرة مع 10⁻¹² بتاعة ε₀!',
  },
  {
    id: 'q_d_ratio',
    experimentId: 'dielectric',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'core',
    titleEn: 'Fast Ratio Method: k = C / C₀',
    promptEn: 'With Air between plates (d = 4.0 mm, D = 200 mm), C₀ = 0.0695 nF. After sliding in Ceramic, C jumps to 0.834 nF. Find k:',
    promptAr: 'قراءة الهواء C₀ = 0.0695 nF. بعد إدخال شريحة السيراميك قفزت السعة إلى C = 0.834 nF. احسب ثابت العزل k:',
    hintEn: 'When geometry (A and d) stays fixed, simply divide k = C / C₀!',
    hintAr: 'طالما المساحة A والمسافة d ثابتين، اقسم مباشرة: k = C / C₀!',
    unit: 'k',
    expectedValue: 12.0,
    tolerancePercent: 3.0,
    trapKind: 'dielectric_units',
    applyState: {
      dielectricMaterialId: 'ceramic',
      dielectricInserted: true,
      capacitorDiameterMm: 200,
      capacitorSeparationMm: 4.0,
      showElectricField: true,
    },
    preferredCamera: 'closeup',
    solutionStepsEn: [
      'Since A and d are unchanged: k = C / C₀',
      'k = 0.834 nF / 0.0695 nF = 12.0 (Ceramic)',
    ],
    solutionStepsAr: [
      'بما أن المساحة والمسافة لم تتغيرا: k = C / C₀',
      'k = 0.834 / 0.0695 = 12.0 (سيراميك عالي العزل)',
    ],
    deepTakeawayEn:
      'Measuring C₀ first lets you cancel all geometry errors — k is purely how many times more charge the capacitor holds with the dielectric inside!',
    deepTakeawayAr:
      'الطريقة الأذكى: ثابت العزل k هو ببساطة "السعة اتضاعفت كام مرة" لما دخلت المادة العازلة بدل الهواء!',
  },
  {
    id: 'q_d_cap_paper',
    experimentId: 'dielectric',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'challenge',
    titleEn: 'Predict Capacitance for Paper Sheet',
    promptEn: 'Insulating Paper (k = 3.5, d = 2.0 mm) fills plates of diameter D = 180 mm (C₀ = 0.1127 nF). Calculate measured C (in nF):',
    promptAr: 'وضعنا ورقاً عازلاً (k = 3.5، سمك d = 2.0 mm) بين لوحين بقطر D = 180 mm (حيث سعة الهواء C₀ = 0.1127 nF). احسب السعة C بالنانو فاراد (nF):',
    hintEn: 'C = k · C₀ = 3.5 × 0.1127 nF.',
    hintAr: 'اضرب مباشرة: C = k × C₀ = 3.5 × 0.1127 nF.',
    unit: 'nF',
    expectedValue: 0.394,
    tolerancePercent: 2.5,
    trapKind: 'dielectric_units',
    applyState: {
      dielectricMaterialId: 'paper',
      dielectricInserted: true,
      capacitorDiameterMm: 180,
      capacitorSeparationMm: 2.0,
      showElectricField: true,
    },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'Air capacitance C₀ = ε₀ A / d = 0.1127 nF',
      'With Paper (k = 3.5): C = 3.5 × 0.1127 = 0.394 nF',
    ],
    solutionStepsAr: [
      'سعة الهواء C₀ = 0.1127 nF',
      'بعد إدخال الورق (k = 3.5): C = 3.5 × 0.1127 = 0.394 nF',
    ],
    deepTakeawayEn:
      'Because k > 1 for every insulating solid, inserting any dielectric ALWAYS increases capacitance!',
    deepTakeawayAr:
      'لأن k > 1 دائماً لأي مادة عازلة، فإدخال العازل يرفع السعة دائماً ويزيد قدرة المكثف على تخزين الشحنة.',
  },
  {
    id: 'q_d_task',
    experimentId: 'dielectric',
    kind: 'interact',
    category: 'hands_on',
    difficulty: 'core',
    titleEn: '3D Bench Mission: Maximize Storage with Ceramic',
    promptEn: 'Select Ceramic (k=12), insert the slab between the 3D capacitor plates, and turn ON E-Field visualization.',
    promptAr: 'مهمة عملية على الـ 3D: اختَر شريحة السيراميك (Ceramic)، أدخلها بين اللوحين، وشغّل خطوط المجال الكهربائي (E-Field).',
    hintEn: 'Click "Dielectric Ceramic", ensure slab is inserted (button says Remove Slab), and toggle E-Field ON.',
    hintAr: 'اختَر Dielectric Ceramic، وتأكد إن الشريحة مدخلة بين اللوحين وزر E-Field مفعّل.',
    applyState: {
      dielectricMaterialId: 'paper',
      dielectricInserted: false,
      showElectricField: false,
    },
    preferredCamera: 'overview',
    interactRules: [
      {
        field: 'dielectricMaterialId',
        expectedEquals: 'ceramic',
        labelEn: 'Ceramic dielectric selected',
        labelAr: 'اختيار مادة السيراميك',
      },
      {
        field: 'dielectricInserted',
        expectedEquals: true,
        labelEn: 'Dielectric slab inserted between plates',
        labelAr: 'إدخال الشريحة بين اللوحين',
      },
      {
        field: 'showElectricField',
        expectedEquals: true,
        labelEn: 'Electric Field vectors enabled',
        labelAr: 'تفعيل عرض خطوط المجال E-Field',
      },
    ],
    solutionStepsEn: [
      'Select "Dielectric Ceramic".',
      'Click "Insert Slab (C)" to slide it between the circular aluminum plates.',
      'Click "E-Field" to inspect how dipoles oppose the external field.',
    ],
    solutionStepsAr: [
      'اختر Dielectric Ceramic.',
      'اضغط Insert Slab لإدخال الشريحة بين اللوحين.',
      'فعّل زر E-Field لمشاهدة خطوط المجال الكهربائي.',
    ],
    deepTakeawayEn:
      'Inside the slab, induced molecular dipoles create an opposing internal field — lowering voltage V for the same charge Q, which multiplies C = Q/V by k!',
    deepTakeawayAr:
      'سر زيادة السعة: جزيئات العازل تستقطب وتنشئ مجالاً معاكساً يضعف المجال الكلي (E = E₀/k) فيقل الجهد وتقفز السعة k ضعف!',
  },
  {
    id: 'q_d_concept',
    experimentId: 'dielectric',
    kind: 'mcq',
    category: 'concept',
    difficulty: 'exam',
    titleEn: 'Predict: Double the Plate Separation d',
    promptEn: 'If you pull the two circular capacitor plates to TWICE the separation distance (d → 2d) while keeping plate area A fixed, what happens to C?',
    promptAr: 'لو ضاعفنا المسافة بين لوحي المكثف للضعف (d → 2d) مع ثبات مساحة اللوحين A، ماذا يحدث للسعة C؟',
    hintEn: 'Check C = k · ε₀ · (A / d): d is in the DENOMINATOR!',
    hintAr: 'انظر للقانون C = k · ε₀ · (A / d): المسافة d في المقام (تناسب عكسي)!',
    applyState: {
      dielectricMaterialId: 'glass',
      dielectricInserted: true,
      capacitorDiameterMm: 200,
      capacitorSeparationMm: 2.5,
      showElectricField: true,
    },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'C doubles (2×)', textAr: 'تتضاعف السعة (2×)' },
      { id: 'b', textEn: 'C drops to HALF (C / 2) — inverse relation', textAr: 'تقل السعة للنصف (C / 2) لأن التناسب عكسي' },
      { id: 'c', textEn: 'C drops to 1/4', textAr: 'تقل للربع' },
      { id: 'd', textEn: 'C does not depend on d', textAr: 'لا تعتمد على d' },
    ],
    correctOptionId: 'b',
    proofState: {
      dielectricMaterialId: 'glass',
      dielectricInserted: true,
      capacitorDiameterMm: 200,
      capacitorSeparationMm: 5.0,
      showElectricField: true,
    },
    proofCamera: 'overview',
    proofLabelEn: 'Watch Separation Double (2.5 → 5.0 mm) on 3D',
    proofLabelAr: 'شاهد مضاعفة المسافة وهبوط السعة للنصف على الـ 3D',
    solutionStepsEn: [
      'C = k · ε₀ · A / d ⇒ C ∝ 1/d.',
      'Doubling d from 2.5 mm to 5.0 mm halves C from 0.668 nF to 0.334 nF!',
    ],
    solutionStepsAr: [
      'السعة تتناسب عكسياً مع المسافة d.',
      'عند مضاعفة d من 2.5 mm إلى 5.0 mm تهبط السعة للنصف بالضبط (من 0.668 إلى 0.334 nF).',
    ],
    deepTakeawayEn:
      'To build a huge capacitor in tiny computer chips, engineers use super-thin gaps d (nanometers!) and high-k dielectrics!',
    deepTakeawayAr:
      'عشان كده في شرائح الكمبيوتر (RAM)، المهندسين بيخلّوا المسافة d رفيعة جداً بالنانومتر مع عازل عالي k عشان يخزنوا شحنة أكبر!',
  },
  {
    id: 'q_d_viva',
    experimentId: 'dielectric',
    kind: 'mcq',
    category: 'viva',
    difficulty: 'core',
    titleEn: 'Oral Exam: Units & Range of k',
    promptEn: 'Professor asks: "What is the SI unit of the dielectric constant k, and can k ever be less than 1 for an insulating solid?"',
    promptAr: 'سؤال شفوي: "ما هي وحدة قياس ثابت العزل k؟ وهل يمكن أن يكون أقل من 1 لمادة عازلة؟"',
    hintEn: 'Look at k = C / C₀ = ε / ε₀ — it is a ratio of two identical physical quantities.',
    hintAr: 'انظر إلى k = C / C₀: البسط والمقام لهما نفس الوحدة (فاراد ÷ فاراد)!',
    applyState: {
      dielectricMaterialId: 'glass',
      dielectricInserted: true,
      capacitorDiameterMm: 200,
      capacitorSeparationMm: 2.5,
    },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'F/m (Farads per meter), always < 1', textAr: 'F/m ودائماً أقل من 1' },
      { id: 'b', textEn: 'Dimensionless (no units), always ≥ 1', textAr: 'بلا وحدات (Dimensionless) ودائماً ≥ 1' },
      { id: 'c', textEn: 'Nano-Farads (nF), between 0 and 10', textAr: 'نانو فاراد (nF)' },
      { id: 'd', textEn: 'Ohms (Ω), always > 100', textAr: 'أوم (Ω)' },
    ],
    correctOptionId: 'b',
    solutionStepsEn: [
      'k = C / C₀ (Farads / Farads) ⇒ all units cancel (dimensionless).',
      'Vacuum has k = 1.000; Air ≈ 1.0006; all solid dielectrics have k > 1.',
    ],
    solutionStepsAr: [
      'k = C / C₀ = ε / ε₀ فهو نسبة بين كميتين متماثلتين ⇒ ليس له وحدة قياس.',
      'قيمة k للفراغ = 1 ولأي مادة عازلة دائماً أكبر من 1.',
    ],
    deepTakeawayEn:
      'Do not confuse ε₀ (Permittivity of free space, 8.854 × 10⁻¹² F/m — HAS units) with k (Relative permittivity — NO units)!',
    deepTakeawayAr:
      'فرّق كويس في الشفوي: ε₀ سماحية الفراغ ولها وحدة F/m، أما ثابت العزل k فليس له وحدة نهائياً!',
  },

  // =========================================================================
  // 05 · OHM'S LAW & SERIES / PARALLEL CIRCUITS (6 Questions)
  // =========================================================================
  {
    id: 'q_o_par_req',
    experimentId: 'ohm',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'core',
    titleEn: 'Parallel Equivalent Resistance (Notebook Circuit)',
    promptEn: 'R₁ = 100 Ω and R₂ = 200 Ω are wired in PARALLEL at V = 6.00 V with Ammeter I = 90.0 mA. Compute R_eq (in Ω):',
    promptAr: 'المقاومتان R₁ = 100 Ω و R₂ = 200 Ω موصلتان على التوازي عند V = 6.00 V والأميتر يقرأ I = 90.0 mA. احسب R_eq بالأوم (Ω):',
    hintEn: 'Convert 90.0 mA → 0.090 A, then R_eq = V / I — or use R_p = (R₁·R₂)/(R₁+R₂).',
    hintAr: 'حوّل 90.0 mA إلى 0.090 A ثم R_eq = 6.00 / 0.090، أو استخدم (100×200)/(100+200).',
    unit: 'Ω',
    expectedValue: 66.67,
    tolerancePercent: 2.0,
    trapKind: 'ohm_series_parallel',
    applyState: {
      ohmMode: 'parallel',
      ohmVoltageV: 6,
      ohmR1Ohm: 100,
      ohmR2Ohm: 200,
      ohmPowerOn: true,
    },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'From meters: I = 90.0 mA = 0.090 A ⇒ R_eq = 6.00 / 0.090 = 66.67 Ω',
      'Check by Parallel law: R_p = (100 × 200) / (100 + 200) = 20000 / 300 = 66.67 Ω',
    ],
    solutionStepsAr: [
      'من الأجهزة: I = 90.0 mA = 0.090 A ⇒ R_eq = 6.00 ÷ 0.090 = 66.67 Ω',
      'بالتوازي: (100 × 200) ÷ (100 + 200) = 66.67 Ω',
    ],
    deepTakeawayEn:
      'Golden sanity check for Parallel circuits: R_eq MUST ALWAYS be strictly smaller than the SMALLEST resistor (66.67 Ω < 100 Ω)!',
    deepTakeawayAr:
      'قاعدة ذهبية للتأكد السريع في التوازي: المقاومة المكافئة R_p دايماً أصغر من أصغر مقاومة في الدايرة (66.67 < 100)!',
  },
  {
    id: 'q_o_ser_curr',
    experimentId: 'ohm',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'exam',
    titleEn: 'Series Circuit Current (mA)',
    promptEn: 'R₁ = 150 Ω and R₂ = 220 Ω are wired in SERIES at V = 7.40 V. Calculate the Ammeter reading I (in mA):',
    promptAr: 'تم توصيل R₁ = 150 Ω و R₂ = 220 Ω على التوالي (Series) بجهد V = 7.40 V. احسب قراءة الأميتر I بالمللي أمبير (mA):',
    hintEn: 'First sum R_s = 150 + 220 = 370 Ω, compute I = 7.40 / 370 in Amperes, then × 1000 for mA!',
    hintAr: 'اجمع أولاً R_s = 150 + 220 = 370 Ω، احسب I = 7.40 / 370 بالأمبير، ثم اضرب في 1000 للحصول على mA.',
    unit: 'mA',
    expectedValue: 20.0,
    tolerancePercent: 2.0,
    trapKind: 'ohm_ma_to_a',
    applyState: {
      ohmMode: 'series',
      ohmVoltageV: 7.4,
      ohmR1Ohm: 150,
      ohmR2Ohm: 220,
      ohmPowerOn: true,
    },
    preferredCamera: 'overview',
    solutionStepsEn: [
      'R_s = R₁ + R₂ = 150 + 220 = 370 Ω',
      'I = V / R_s = 7.40 / 370 = 0.020 A = 20.0 mA',
    ],
    solutionStepsAr: [
      'في التوالي: R_s = 150 + 220 = 370 Ω',
      'التيار: I = 7.40 ÷ 370 = 0.020 A = 20.0 mA',
    ],
    deepTakeawayEn:
      'In Series, the SAME 20.0 mA flows through R₁ and R₂, while voltage splits proportionally: V₁ = 3.0 V and V₂ = 4.4 V (3.0 + 4.4 = 7.4 V).',
    deepTakeawayAr:
      'في التوالي: نفس الـ 20 mA بتمر في المقاومتين، لكن الجهد بيتجزأ حسب قيمة كل مقاومة (V₁ = 3.0 V و V₂ = 4.4 V).',
  },
  {
    id: 'q_o_par_branch',
    experimentId: 'ohm',
    kind: 'numeric',
    category: 'calculation',
    difficulty: 'challenge',
    titleEn: 'Parallel Branch Current Split',
    promptEn: 'With R₁ = 100 Ω ∥ R₂ = 200 Ω across V = 6.00 V, the total current is 90.0 mA. How much current I₁ flows through R₁ ALONE (in mA)?',
    promptAr: 'في التوصيل على التوازي (R₁ = 100 Ω و R₂ = 200 Ω) عند 6.00 V، التيار الكلي 90.0 mA. كم قيمة التيار I₁ المار في R₁ فقط (بالـ mA)؟',
    hintEn: 'In Parallel, BOTH resistors get the full 6.00 V! So I₁ = V / R₁ = 6 / 100 A.',
    hintAr: 'في التوازي الجهد ثابت على كل فرع (6.00 V)! إذن I₁ = 6.00 ÷ 100 بالأمبير ثم اضرب في 1000.',
    unit: 'mA',
    expectedValue: 60.0,
    tolerancePercent: 2.0,
    trapKind: 'ohm_ma_to_a',
    applyState: {
      ohmMode: 'parallel',
      ohmVoltageV: 6,
      ohmR1Ohm: 100,
      ohmR2Ohm: 200,
      ohmPowerOn: true,
    },
    preferredCamera: 'closeup',
    solutionStepsEn: [
      'In Parallel, V₁ = V₂ = V = 6.00 V.',
      'I₁ = V / R₁ = 6.00 / 100 = 0.060 A = 60.0 mA',
      'And I₂ = 6.00 / 200 = 30.0 mA ⇒ Check: 60 + 30 = 90.0 mA!',
    ],
    solutionStepsAr: [
      'في التوازي الجهد ثابت على الفرعين: V₁ = 6.00 V.',
      'I₁ = 6.00 ÷ 100 = 0.060 A = 60.0 mA (والفرع التاني I₂ = 30.0 mA والمجموع 90 mA).',
    ],
    deepTakeawayEn:
      'Current prefers the easier path! Since R₁ (100 Ω) has HALF the resistance of R₂ (200 Ω), it carries TWICE as much current (60 mA vs 30 mA).',
    deepTakeawayAr:
      'التيار بيفضل الطريق الأسهل! لأن R₁ نص مقاومة R₂، بيمر فيها ضعف التيار (60 mA مقابل 30 mA).',
  },
  {
    id: 'q_o_task',
    experimentId: 'ohm',
    kind: 'interact',
    category: 'hands_on',
    difficulty: 'core',
    titleEn: '3D Bench Mission: Build the Notebook Circuit',
    promptEn: 'Configure the 3D Blue Trainer Board: turn AC Power ON, wire PARALLEL (100 Ω ∥ 200 Ω), and dial DC Supply to 6.0 V.',
    promptAr: 'مهمة عملية على الـ 3D: شغّل مفتاح الطاقة (AC Power ON)، اختَر التوازي (Parallel) بمقاومتين 100Ω و 200Ω، واضبط الجهد على 6.0 V.',
    hintEn: 'Use the controls below the 3D board: AC Power ON, Parallel, R₁=100Ω, R₂=200Ω, DC Dial = 6.0 V.',
    hintAr: 'شغّل AC Power، اختر Parallel، واضبط R₁=100Ω و R₂=200Ω وبكرة الجهد على 6.0 V.',
    applyState: {
      ohmPowerOn: false,
      ohmMode: 'series',
      ohmR1Ohm: 150,
      ohmR2Ohm: 330,
      ohmVoltageV: 3.0,
    },
    preferredCamera: 'overview',
    interactRules: [
      {
        field: 'ohmPowerOn',
        expectedEquals: true,
        labelEn: 'AC Power switched ON',
        labelAr: 'تشغيل مفتاح الطاقة AC Power',
      },
      {
        field: 'ohmMode',
        expectedEquals: 'parallel',
        labelEn: 'Circuit wired in Parallel',
        labelAr: 'توصيل الدائرة على التوازي',
      },
      {
        field: 'ohmR1Ohm',
        expectedNumber: 100,
        tolerance: 1,
        labelEn: 'R₁ = 100 Ω',
        labelAr: 'ضبط R₁ = 100 Ω',
      },
      {
        field: 'ohmR2Ohm',
        expectedNumber: 200,
        tolerance: 1,
        labelEn: 'R₂ = 200 Ω',
        labelAr: 'ضبط R₂ = 200 Ω',
      },
      {
        field: 'ohmVoltageV',
        expectedNumber: 6.0,
        tolerance: 0.2,
        labelEn: 'DC Supply dialed to 6.0 V',
        labelAr: 'ضبط الجهد على 6.0 V',
      },
    ],
    solutionStepsEn: [
      'Toggle AC Power ON.',
      'Select Parallel (R₁ // R₂), set R₁ = 100 Ω and R₂ = 200 Ω.',
      'Slide DC Supply Dial to 6.0 V — watch Ammeter jump to 90.0 mA!',
    ],
    solutionStepsAr: [
      'شغّل مفتاح الطاقة AC Power ON.',
      'اختر Parallel واضبط R₁=100Ω و R₂=200Ω والجهد على 6.0 V.',
      'شاهد قراءة الأميتر 90.0 mA والفولتميتر 6.00 V على الأجهزة الـ 3D!',
    ],
    deepTakeawayEn:
      'Look at the 3D board wiring: notice how the two white 9-hole pads tie both ends of R₁ and R₂ together into two shared voltage nodes!',
    deepTakeawayAr:
      'بص على اللوحة الزرقاء: المربعين البيض بيجمعوا طرفي R₁ و R₂ في نفس العقدتين عشان الجهد عليهم يبقى متساوي تماماً.',
  },
  {
    id: 'q_o_concept',
    experimentId: 'ohm',
    kind: 'mcq',
    category: 'concept',
    difficulty: 'exam',
    titleEn: 'Predict: Rewire Series → Parallel at 6 V',
    promptEn: 'You keep R₁ = 100 Ω, R₂ = 200 Ω, and DC Voltage = 6.0 V fixed, but rewire from SERIES to PARALLEL. What happens to the Ammeter current I?',
    promptAr: 'ثبّتنا المقاومتين (100Ω و 200Ω) والجهد (6.0 V) لكن حوّلنا التوصيل من توالي (Series) إلى توازي (Parallel). ماذا يحدث للتيار I؟',
    hintEn: 'Compare R_s = 300 Ω vs R_p = 66.67 Ω inside I = V / R_eq!',
    hintAr: 'قارن المقاومة المكافئة في التوالي (300Ω) بالتوازي (66.67Ω) في قانون I = V / R_eq!',
    applyState: {
      ohmMode: 'series',
      ohmVoltageV: 6,
      ohmR1Ohm: 100,
      ohmR2Ohm: 200,
      ohmPowerOn: true,
    },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'Drops 4.5× lower (from 90 mA to 20 mA)', textAr: 'ينخفض 4.5 مرة' },
      { id: 'b', textEn: 'Jumps 4.5× higher (from 20.0 mA to 90.0 mA)', textAr: 'يقفز 4.5 أضعاف (من 20.0 mA إلى 90.0 mA)' },
      { id: 'c', textEn: 'Stays fixed at 20.0 mA because V did not change', textAr: 'يبقى ثابتاً لأن الجهد لم يتغير' },
      { id: 'd', textEn: 'Drops to 0 mA', textAr: 'يصبح صفراً' },
    ],
    correctOptionId: 'b',
    proofState: {
      ohmMode: 'parallel',
      ohmVoltageV: 6,
      ohmR1Ohm: 100,
      ohmR2Ohm: 200,
      ohmPowerOn: true,
    },
    proofCamera: 'overview',
    proofLabelEn: 'Watch Live Series → Parallel Rewiring on 3D',
    proofLabelAr: 'شاهد تحويل التوصيل وقفزة الأميتر على الـ 3D',
    solutionStepsEn: [
      'Series: R_s = 300 Ω ⇒ I = 6 / 300 = 20.0 mA.',
      'Parallel: R_p = 66.67 Ω ⇒ I = 6 / 66.67 = 90.0 mA (4.5× larger!).',
    ],
    solutionStepsAr: [
      'في التوالي: R_s = 300 Ω ⇒ I = 20.0 mA.',
      'في التوازي: R_p = 66.67 Ω ⇒ I = 90.0 mA (أكبر بـ 4.5 مرات لأن التيار لقى مسارين متوازيين!).',
    ],
    deepTakeawayEn:
      'Think of resistors like highway toll lanes: adding a lane in Parallel lets MORE traffic (current) flow at once!',
    deepTakeawayAr:
      'تخيل المقاومات زي بوابات مرور: إضافة طريق على التوازي بيقلل الزحمة (المقاومة) فيعدي تيار أكتر بكتير!',
  },
  {
    id: 'q_o_viva',
    experimentId: 'ohm',
    kind: 'mcq',
    category: 'viva',
    difficulty: 'core',
    titleEn: 'Oral Exam: Ammeter vs Voltmeter Wiring',
    promptEn: 'Professor asks: "How MUST you wire the Ammeter and Voltmeter on the lab board, and what happens if you connect an Ammeter in Parallel?"',
    promptAr: 'سؤال شفوي مضمون 100%: "كيف نوصّل الأميتر والفولتميتر في الدائرة؟ وماذا يحدث لو وصلنا الأميتر على التوازي بالغلط؟"',
    hintEn: 'An Ammeter has tiny internal resistance (~0 Ω); a Voltmeter has huge internal resistance (~MΩ).',
    hintAr: 'مقاومة الأميتر الداخلية صغيرة جداً (تكاد تكون صفر)، بينما مقاومة الفولتميتر كبيرة جداً (ميجا أوم).',
    applyState: {
      ohmMode: 'parallel',
      ohmVoltageV: 6,
      ohmR1Ohm: 100,
      ohmR2Ohm: 200,
      ohmPowerOn: true,
    },
    preferredCamera: 'overview',
    options: [
      { id: 'a', textEn: 'Both in Series so they read the same current', textAr: 'الاثنين على التوالي' },
      { id: 'b', textEn: 'Ammeter in SERIES (low R), Voltmeter in PARALLEL (high R); parallel Ammeter causes a short circuit & blows the fuse!', textAr: 'الأميتر على التوالي (مقاومته صغيرة) والفولتميتر على التوازي (مقاومته كبيرة) — والأميتر توازي يعمل قفلة ويحرق الفيوز!' },
      { id: 'c', textEn: 'Ammeter in PARALLEL, Voltmeter in SERIES', textAr: 'الأميتر على التوازي والفولتميتر على التوالي' },
      { id: 'd', textEn: 'Either order works on digital multimeters', textAr: 'لا فرق في الأجهزة الرقمية' },
    ],
    correctOptionId: 'b',
    solutionStepsEn: [
      'Ammeter must be in SERIES with tiny R so all circuit current passes through without voltage drop.',
      'Voltmeter must be in PARALLEL with huge R so it senses voltage without drawing current.',
      'Putting a ~0 Ω Ammeter in parallel creates a short circuit — that is why the blue board has a protection Fuse!',
    ],
    solutionStepsAr: [
      'الأميتر يُوصَّل على التوالي ومقاومته الداخلية صغيرة جداً حتى لا يعوق التيار.',
      'الفولتميتر يُوصَّل على التوازي ومقاومته الداخلية ضخمة جداً حتى لا يسحب تياراً.',
      'توصيل الأميتر على التوازي يعمل Short Circuit ويحرق فيوز الحماية في اللوحة فوراً!',
    ],
    deepTakeawayEn:
      'Remember: Ammeter = A-Series (in the loop); Voltmeter = V-Parallel (across the terminals). Never short the supply with an Ammeter!',
    deepTakeawayAr:
      'احفظها للأبد: الأميتر جوه السلك (توالي) — الفولتميتر فوق الطرفين (توازي)!',
  },
];

export function getQuestionsForExperiment(expId: ExperimentId): LabQuestion[] {
  return QUESTION_BANK.filter((q) => q.experimentId === expId);
}

/**
 * 18 Deep Intuition "Why?" Cards (3 per experiment) with one-click 3D proof demos!
 * Designed for genuine first-principles understanding instead of rote memorization.
 */
export const DEEP_INTUITION_CARDS: Record<ExperimentId, DeepIntuitionCard[]> = {
  vernier: [
    {
      id: 'int_v_1',
      experimentId: 'vernier',
      questionEn: 'How can a metal ruler with 1 mm ticks measure to 0.05 mm precision?',
      questionAr: 'إزاي مسطرة مقسمة لـ 1 mm بس بتقدر تقيس بدقة 0.05 mm (جزء من 20)؟',
      shortAnswerEn: 'Each Vernier tick is slightly shorter (0.95 mm vs 1.00 mm) — creating a 0.05 mm "vernier beat"!',
      shortAnswerAr: 'كل شرطة على الورنية أقصر بـ 0.05 mm من المليمتر العادي — فالفرق التراكمي بيكشف الكسر بدقة!',
      whyEn:
        '20 Vernier divisions span 19 mm (or 39 mm), so every single division lags by 0.05 mm. When the jaw moves by k × 0.05 mm, exactly the k-th Vernier line catches up and aligns with a main scale tick!',
      whyAr:
        'الورنية مقسمة بحيث كل شرطة أقصر من المليمتر بـ 0.05 mm. فلما الفك يتحرك بمقدار k × 0.05 mm، الشرطة رقم k بالظبط هي اللي بتلحق وتنطبق على شرطة التدريج الرئيسي!',
      demoLabelEn: 'See 14th Tick Align (24.70 mm)',
      demoState: { vernierMm: 24.7, vernierWorkpiece: 'none', vernierLocked: true },
      demoCamera: 'closeup',
    },
    {
      id: 'int_v_2',
      experimentId: 'vernier',
      questionEn: 'Why is Zero Error checked BEFORE measuring anything?',
      questionAr: 'ليه لازم نختبر خطأ الصفر (Zero Error) قبل ما نقيس أي جسم؟',
      shortAnswerEn: 'Any gap or offset at 0.00 mm adds a systematic bias to every reading.',
      shortAnswerAr: 'لأن أي ترحيل عند الصفر هيتجمع أو يتطرح بالغلط على كل قياساتك (خطأ منتظم).',
      whyEn:
        'When jaws close gently with nothing inside, Vernier 0 must line up cleanly with Main 0. If it reads +0.10 mm when closed, you must subtract 0.10 mm from every subsequent measurement.',
      whyAr:
        'عند غلق الفكين تماماً لازم صفر الورنية ينطبق على صفر التدريج الرئيسي. لو كان فيه قراءة موجبة أو سالبة لازم تصححها في كل قراءة.',
      demoLabelEn: 'Close Jaws to 0.00 mm',
      demoState: { vernierMm: 0, vernierWorkpiece: 'none', vernierLocked: false },
      demoCamera: 'closeup',
    },
    {
      id: 'int_v_3',
      experimentId: 'vernier',
      questionEn: 'Why does a small diameter error hurt Volume 2× more than Height?',
      questionAr: 'ليه غلط بسيط في قياس القطر D بيأثر على الحجم ضعف تأثير غلط الارتفاع h؟',
      shortAnswerEn: 'Because Volume = πr²h squares the radius (r²)!',
      shortAnswerAr: 'لأن قانون الحجم V = πr²h فيه تربيع لنصف القطر (r²)!',
      whyEn:
        'A 1% error in height h causes a 1% error in volume, while a 1% error in diameter D causes a 2% error in volume (ΔV/V = 2·ΔD/D + Δh/h). That is why measuring D carefully with the Vernier is crucial!',
      whyAr:
        'غلط 1% في الارتفاع يسبب 1% غلط في الحجم، لكن غلط 1% في القطر يسبب 2% غلط في الحجم عشان التربيع — عشان كده دقة قياس القطر أهم!',
      demoLabelEn: 'Clamp Cylinder D = 30.10 mm',
      demoState: { vernierMm: 30.1, vernierWorkpiece: 'cylinder_d', vernierLocked: true },
      demoCamera: 'overview',
    },
  ],

  micrometer: [
    {
      id: 'int_m_1',
      experimentId: 'micrometer',
      questionEn: 'Why does the Sleeve have TWO rows of ticks (upper 1 mm and lower 0.5 mm)?',
      questionAr: 'ليه الكم الثابت (Sleeve) عليه تدريجين: فوق كل 1 mm وتحت أنصاف 0.5 mm؟',
      shortAnswerEn: 'Because 1 full thimble rotation moves only 0.50 mm — it takes TWO turns per millimeter!',
      shortAnswerAr: 'لأن اللفة الكاملة للجلبة بتحرك العمود 0.50 mm بس، يعني المليمتر الواحد محتاج لفتين!',
      whyEn:
        'Without the lower half-mm ticks, 7.22 mm and 7.72 mm would both show "7" on top and "22" on the thimble! The lower tick immediately tells you whether you are in the first half (0.00–0.49) or second half (0.50–0.99).',
      whyAr:
        'لولا الشرطة السفلية، كانت القراءة 7.22 mm و 7.72 mm هتظهر بنفس الشكل (7 فوق و 22 على الجلبة)! الشرطة السفلية هي اللي بتفرق النص الأول عن النص التاني.',
      demoLabelEn: 'Inspect 7.72 mm Half-Tick on 3D',
      demoState: { micrometerMm: 7.72, micrometerSample: 'ball', micrometerLocked: true },
      demoCamera: 'closeup',
    },
    {
      id: 'int_m_2',
      experimentId: 'micrometer',
      questionEn: 'How does a Micrometer achieve 5× better precision than a Vernier Caliper?',
      questionAr: 'إزاي الميكرومتر أدق 5 مرات من القدمة ذات الورنية (0.01 mm مقابل 0.05 mm)؟',
      shortAnswerEn: 'Screw-thread mechanical amplification converts tiny linear motion into wide circular rotation!',
      shortAnswerAr: 'المسمار اللولبي بيحوّل حركة خطية دقيقة جداً (0.5 mm) لدورة دائرية كبيرة مقسمة لـ 50 شرطة!',
      whyEn:
        'Dividing a tiny 0.50 mm linear pitch around a large circular drum circumference (50 spaced lines) magnifies every 0.01 mm step so your naked eye can read it effortlessly.',
      whyAr:
        'فرد مسافة 0.50 mm على محيط أسطوانة دائرية كبيرة مقسمة لـ 50 شرطة واضحة بيخلي العين تقرأ جزء من مائة من المليمتر بسهولة!',
      demoLabelEn: 'Measure 0.29 mm Thin Wire',
      demoState: { micrometerMm: 0.29, micrometerSample: 'wire', micrometerLocked: true },
      demoCamera: 'closeup',
    },
    {
      id: 'int_m_3',
      experimentId: 'micrometer',
      questionEn: 'What goes wrong if you over-tighten the Thimble by hand?',
      questionAr: 'إيه المشكلة لو ربطت الجلبة بإيدك جامد بدون السقاطة (Ratchet)؟',
      shortAnswerEn: 'You compress the specimen (reading too small) and permanently wear the precision screw thread.',
      shortAnswerAr: 'هتضغط السلك فيطلع القطر أصغر من الحقيقي، وكمان هتبوظ سن اللولب الدقيق في الجهاز.',
      whyEn:
        'Even 0.05 mm of elastic frame flex or soft wire squashing ruins a 0.01 mm instrument. Stopping at 3 ratchet clicks guarantees identical gentle contact every time.',
      whyAr:
        'أي انضغاط بسيط 0.05 mm في السلك أو الإطار بيضيع دقة الـ 0.01 mm — عشان كده بنقف عند 3 تكات سقاطة.',
      demoLabelEn: 'See Ratchet Knob on 3D',
      demoState: { micrometerMm: 3.09, micrometerSample: 'plate', micrometerLocked: false },
      demoCamera: 'overview',
    },
  ],

  hooke: [
    {
      id: 'int_h_1',
      experimentId: 'hooke',
      questionEn: 'What IS the spring constant k physically inside the metal coil?',
      questionAr: 'إيه هو ثابت الزنبرك k فيزيائياً؟ ليه زنبرك لين وزببرك تاني صلب؟',
      shortAnswerEn: 'k measures resistance to stretching — thicker wire & fewer coils mean much larger k!',
      shortAnswerAr: 'k هو مقياس مقاومة الزنبرك للاستطالة — سلك أتخن ولفات أقل = ثابت k أكبر وصلابة أعلى!',
      whyEn:
        'When you pull a spring, the metal wire actually twists in torsion. Stiffer alloys (brass/steel) and thicker wire resist twisting strongly, giving a larger restoring force per meter (k).',
      whyAr:
        'لما بتشد الزنبرك، السلك نفسه بيتعرض لالتواء (Torsion). كل ما كان السلك أتخن والمعدن أصلب، احتجت قوة أكبر عشان تشده نفس المسافة.',
      demoLabelEn: 'Compare Stiff Brass (k=40) at 100g',
      demoState: { hookeSpringId: 'stiff_brass', hookeMassGrams: 100 },
      demoCamera: 'overview',
    },
    {
      id: 'int_h_2',
      experimentId: 'hooke',
      questionEn: 'Why do we extract k from the GRAPH SLOPE instead of just one measurement?',
      questionAr: 'ليه بنحسب k من ميل الخط البياني لـ 8 قراءات ومش من قراءة واحدة بس؟',
      shortAnswerEn: 'Averaging 8 points cancels random ruler errors and proves the spring is still linear!',
      shortAnswerAr: 'الخط البياني بيوزع ويلغي أخطاء القراءة العشوائية، وكمان بيثبت بصرياً إن العلاقة لسه خطية!',
      whyEn:
        'One reading can have parallax error or a slight x₀ offset. A straight line fit across 20 g → 160 g averages out noise and immediately reveals if the spring bent past its elastic limit.',
      whyAr:
        'قراءة واحدة ممكن يكون فيها خطأ نظر في المسطرة، لكن ميل خط يمر بـ 8 نقاط بيعطي أدق قيمة لـ k ويكشف لو الزنبرك خرج عن حد المرونة.',
      demoLabelEn: 'Load All 8 Lab Points (k ≈ 16)',
      demoState: { hookeSpringId: 'lab_manual', hookeMassGrams: 160 },
      demoCamera: 'overview',
    },
    {
      id: 'int_h_3',
      experimentId: 'hooke',
      questionEn: 'Where does the gravitational energy go when weights stretch the spring?',
      questionAr: 'فين بتروح طاقة الوضع لما الثقل بينزل ويشد الزنبرك؟',
      shortAnswerEn: 'Stored inside the stretched coils as Elastic Potential Energy U = ½ k (Δx)²!',
      shortAnswerAr: 'بتتخزن جوه لفات الزنبرك كطاقة وضع مرنة U = ½ k (Δx)² (مساحة المثلث تحت المنحنى)!',
      whyEn:
        'The area under the F_W vs Δx straight line is a triangle: Area = ½ × base (Δx) × height (k·Δx) = ½ k (Δx)². That is the exact energy ready to snap the spring back up!',
      whyAr:
        'المساحة تحت خط F مع Δx هي مثلث = ½ × القاعدة × الارتفاع = ½ k (Δx)²، وهي الطاقة المخزنة في الزنبرك.',
      demoLabelEn: 'Stretch Soft Spring to 160g',
      demoState: { hookeSpringId: 'lab_manual', hookeMassGrams: 160 },
      demoCamera: 'closeup',
    },
  ],

  pendulum: [
    {
      id: 'int_p_1',
      experimentId: 'pendulum',
      questionEn: 'WHY does bob mass cancel out completely from the pendulum period T?',
      questionAr: 'ليه الكتلة m ملهاش أي تأثير نهائياً على الزمن الدوري للبندول T؟',
      shortAnswerEn: 'Because both the driving gravity force (m·g sin θ) and inertia (m·a) are proportional to m!',
      shortAnswerAr: 'لأن قوة الجاذبية المرجّعة (m·g sin θ) والقصور الذاتي (m·a) الاتنين فيهم m فبتطير من الطرفين!',
      whyEn:
        'Newton\'s 2nd law gives m·a = −m·g sin θ. Dividing both sides by m leaves a = −g sin θ — identical acceleration for 40 g, 80 g, or a bowling ball!',
      whyAr:
        'من قانون نيوتن الثاني: m·a = −m·g sin θ. بقسمة الطرفين على m تروح الكتلة تماماً ويبقى التسارع يعتمد على g والزاوية فقط!',
      demoLabelEn: 'Test 80 g Double Mass at 86 cm',
      demoState: { pendulumLengthCm: 86, pendulumMassGrams: 80, pendulumRunning: true },
      demoCamera: 'overview',
    },
    {
      id: 'int_p_2',
      experimentId: 'pendulum',
      questionEn: 'Why must the release angle stay small (≤ 20°)?',
      questionAr: 'ليه لازم نزيح البندول بزاوية صغيرة (أقل من 20°) ومش 60° مثلاً؟',
      shortAnswerEn: 'The formula T = 2π√(L/g) relies on the small-angle approximation sin θ ≈ θ (in radians).',
      shortAnswerAr: 'لأن القانون T = 2π√(L/g) مبني على تقريب الزوايا الصغيرة sin θ ≈ θ (بالتقدير الدائري).',
      whyEn:
        'At 15°, sin θ and θ differ by only ~1%, keeping the restoring force proportional to displacement (true SHM). At large angles like 60°, the restoring force weakens and T becomes noticeably longer!',
      whyAr:
        'عند زاوية 15° الفرق بين sin θ و θ حوالي 1% فقط، لكن عند زوايا كبيرة (60°) يضعف التقريب ويزيد الزمن الدوري عن القانون.',
      demoLabelEn: 'Swing Smoothly at 14° (L=86 cm)',
      demoState: { pendulumLengthCm: 86, pendulumMassGrams: 40, pendulumAngleDeg: 14, pendulumRunning: true },
      demoCamera: 'overview',
    },
    {
      id: 'int_p_3',
      experimentId: 'pendulum',
      questionEn: 'From where to where is Length L actually measured?',
      questionAr: 'من فين لفين بالظبط بنقيس طول البندول L؟',
      shortAnswerEn: 'From the pivot eyelet down to the CENTER OF MASS of the bob — not just the string!',
      shortAnswerAr: 'من نقطة التعليق العلوية لحد مركز ثقل الكتلة (منتصف الثقل)، مش طول الخيط لوحده!',
      whyEn:
        'If you only measure the string and ignore the bob radius (~2 cm), every L value is shifted short by 2 cm, biasing your calculated gravity g!',
      whyAr:
        'لو قست الخيط بس ونسيت نص قطر الكتلة، هتطلع كل قيم L ناقصة فهتأثر على دقة حساب عجلة الجاذبية g.',
      demoLabelEn: 'Zoom Onto Bob Center of Mass',
      demoState: { pendulumLengthCm: 86, pendulumMassGrams: 40, pendulumRunning: true },
      demoCamera: 'closeup',
    },
  ],

  dielectric: [
    {
      id: 'int_d_1',
      experimentId: 'dielectric',
      questionEn: 'HOW does an insulating plastic/glass sheet multiply capacitance k times?',
      questionAr: 'إزاي حتة زجاج أو ورق عازل بتضاعف سعة المكثف 6 أو 12 مرة وهي أصلاً مش موصّلة للكهرباء؟',
      shortAnswerEn: 'Polarized dipoles inside the insulator weaken the electric field (E = E₀/k), allowing k× more charge at the same voltage!',
      shortAnswerAr: 'جزيئات العازل بتستقطب وتعمل مجال معاكس بيضعف المجال الكلي (E = E₀/k)، فالمكثف يقدر يخزن شحنة أكبر k مرة بنفس الجهد!',
      whyEn:
        'When placed in the plate field E₀, bound positive/negative charges inside the dielectric shift slightly, creating an opposing field. Lower net field means lower voltage V = E·d for the same Q ⇒ C = Q/V jumps k×!',
      whyAr:
        'المجال الخارجي بيشد الشحنات المقيدة جوه جزيئات العازل فيتكون مجال داخلي معاكس يقلل الجهد V لنفس الشحنة Q، وبالتالي السعة C = Q/V تقفز k ضعف!',
      demoLabelEn: 'Insert Glass (k=6) + E-Field',
      demoState: { dielectricMaterialId: 'glass', dielectricInserted: true, showElectricField: true },
      demoCamera: 'overview',
    },
    {
      id: 'int_d_2',
      experimentId: 'dielectric',
      questionEn: 'Why must the plates press FLUSH against the dielectric slab with zero air gap?',
      questionAr: 'ليه لازم نضغط لوحي المكثف برفق عشان يلامسوا الشريحة العازلة بدون أي فراغ هواء؟',
      shortAnswerEn: 'Even a tiny 0.2 mm air gap acts as a small capacitor in SERIES, crashing the measured k!',
      shortAnswerAr: 'لأن أي فراغ هواء صغير (حتى 0.2 mm) بيشتغل كمكثف صغير على التوالي مع العازل فبيوقع قيمة k المقاسة جداً!',
      whyEn:
        'Because air has k = 1 (much smaller than Ceramic k = 12), a tiny air gap dominates 1/C_total = 1/C_air + 1/C_slab and makes a k = 12 ceramic look like k = 4!',
      whyAr:
        'سعة الهواء صغيرة جداً، ففي التوالي (1/C = 1/C_air + 1/C_slab) الفراغ الصغير بيسيطر على النتيجة ويدي قراءة k أقل بكتير من الحقيقة!',
      demoLabelEn: 'Compare Air Gap (Slab Removed)',
      demoState: { dielectricMaterialId: 'ceramic', dielectricInserted: false, showElectricField: true },
      demoCamera: 'overview',
    },
    {
      id: 'int_d_3',
      experimentId: 'dielectric',
      questionEn: 'How do Plate Diameter D and Gap d control C differently?',
      questionAr: 'إيه الفرق بين تأثير قطر اللوح D والمسافة d على السعة؟',
      shortAnswerEn: 'Doubling diameter D quadruples C (4× because A = πr²), while doubling d halves C (½×)!',
      shortAnswerAr: 'مضاعفة القطر D تضاعف السعة 4 مرات (لأن المساحة فيها r²)، بينما مضاعفة المسافة d تقللها للنصف!',
      whyEn:
        'C = k·ε₀·π(D/2)² / d. Notice D is squared in the numerator while d is linear in the denominator — larger area gives charges more room to spread out!',
      whyAr:
        'المساحة A = π(D/2)² فيها تربيع في البسط، فزيادة القطر بتدي مساحة أكبر بكتير لتخزين الشحنات، عكس المسافة d اللي في المقام.',
      demoLabelEn: 'Maximize Area (D = 240 mm)',
      demoState: { dielectricMaterialId: 'glass', dielectricInserted: true, capacitorDiameterMm: 240, capacitorSeparationMm: 2.5 },
      demoCamera: 'overview',
    },
  ],

  ohm: [
    {
      id: 'int_o_1',
      experimentId: 'ohm',
      questionEn: 'Why is Parallel R_eq ALWAYS smaller than the smallest resistor?',
      questionAr: 'ليه المقاومة المكافئة في التوازي دايماً أصغر من أصغر مقاومة في الدايرة؟',
      shortAnswerEn: 'Adding a parallel branch opens an EXTRA current path — never blocks the first one!',
      shortAnswerAr: 'لأن توصيل مقاومة على التوازي بيفتح مسار إضافي جديد للتيار بدون ما يقفل المسار الأول!',
      whyEn:
        'With R₁ = 100 Ω alone at 6 V, 60 mA flows. Adding R₂ = 200 Ω in parallel keeps that 60 mA flowing AND adds 30 mA more (90 mA total). More current at the same voltage means LOWER equivalent resistance (66.67 Ω)!',
      whyAr:
        'مع R₁=100Ω لوحدها بيمر 60 mA. لما تحط R₂=200Ω توازي الـ 60 mA بتفضل ماشية ويزيد عليها 30 mA (المجموع 90 mA) — تيار أكتر بنفس الجهد = مقاومة أقل!',
      demoLabelEn: 'Watch Parallel Current Split (90 mA)',
      demoState: { ohmMode: 'parallel', ohmVoltageV: 6, ohmR1Ohm: 100, ohmR2Ohm: 200, ohmPowerOn: true },
      demoCamera: 'overview',
    },
    {
      id: 'int_o_2',
      experimentId: 'ohm',
      questionEn: 'What stays CONSTANT and what SPLITS in Series vs Parallel?',
      questionAr: 'إيه اللي بيفضل ثابت وإيه اللي بيتجزأ في التوالي مقابل التوازي؟',
      shortAnswerEn: 'SERIES: Same Current I, Voltage splits (V₁+V₂). PARALLEL: Same Voltage V, Current splits (I₁+I₂)!',
      shortAnswerAr: 'توالي: التيار ثابت والجهد بيتجزأ (V₁+V₂). توازي: الجهد ثابت والتيار بيتجزأ (I₁+I₂)!',
      whyEn:
        'In Series there is only one continuous wire loop, so charge has nowhere to branch (I₁ = I₂), but energy drops across each resistor (V = V₁ + V₂). In Parallel, both resistors touch the exact same two voltage nodes (V₁ = V₂)!',
      whyAr:
        'في التوالي فيه مسار واحد بس فالتيار ثابت، لكن الجهد بيتوزع على المقاومتين. في التوازي المقاومتين مربوطين بنفس نقطتين الجهد فجهدهم متساوي والتيار بيتفرع!',
      demoLabelEn: 'Compare Series (20 mA, V Splits)',
      demoState: { ohmMode: 'series', ohmVoltageV: 6, ohmR1Ohm: 100, ohmR2Ohm: 200, ohmPowerOn: true },
      demoCamera: 'overview',
    },
    {
      id: 'int_o_3',
      experimentId: 'ohm',
      questionEn: 'Why must you plot V (Y-axis) vs I in AMPERES (X-axis) to read R from Slope?',
      questionAr: 'ليه بنحوّل التيار من mA لأمبير (÷1000) قبل ما نحسب الميل ΔV / ΔI؟',
      shortAnswerEn: '1 Ohm is defined as 1 Volt per 1 AMPERE — dividing by mA gives kΩ instead of Ω (1000× off)!',
      shortAnswerAr: 'الأوم = فولت ÷ أمبير (مش مللي أمبير) — لو قسمت على mA الناتج هيطلع بالكيلو أوم (أصغر بـ 1000 مرة)!',
      whyEn:
        'If V = 6.0 V and I = 90 mA: 6 / 90 = 0.0667 kΩ = 66.67 Ω. Always convert mA → A by multiplying by 10⁻³ first!',
      whyAr:
        'مثلاً 6V ÷ 90mA = 0.0667 kΩ = 66.67 Ω. التحويل لأمبير (÷1000) قبل القسمة بيحميك من أشهر غلطة حسابية في الامتحان.',
      demoLabelEn: 'Inspect Single 150 Ω Linear Slope',
      demoState: { ohmMode: 'single', ohmVoltageV: 6, ohmR1Ohm: 150, ohmPowerOn: true },
      demoCamera: 'closeup',
    },
  ],
};
