import { evaluateExamAnswer } from './calculations';
import type {
  ExperimentId,
  InteractiveCheckRule,
  LabQuestion,
  LabSimState,
} from './types';

export interface NumericCheckOutcome {
  passed: boolean;
  errorPercent: number;
  headlineEn: string;
  headlineAr: string;
  diagnosisEn?: string;
  diagnosisAr?: string;
}

/**
 * Evaluates a numeric answer and performs intelligent physics-trap diagnosis
 * so students immediately understand WHY they missed (unit error, half-mm trap,
 * diameter vs radius, mA vs A, series vs parallel, etc.) rather than seeing a generic error.
 */
export function evaluateNumericWithDiagnosis(
  question: LabQuestion,
  userValue: number
): NumericCheckOutcome {
  const expected = question.expectedValue ?? 0;
  const tolerance = question.tolerancePercent ?? 3;
  const evalRes = evaluateExamAnswer(userValue, expected, tolerance);

  if (evalRes.passed) {
    return {
      passed: true,
      errorPercent: evalRes.errorPercent,
      headlineEn:
        evalRes.errorPercent < 0.2
          ? 'Exact match! Deep precision.'
          : `Correct! (Error ${evalRes.errorPercent}%)`,
      headlineAr:
        evalRes.errorPercent < 0.2
          ? 'إجابة دقيقة 100%! ممتاز جداً.'
          : `إجابة صحيحة! نسبة الخطأ ${evalRes.errorPercent}%`,
    };
  }

  const ratio = expected !== 0 ? userValue / expected : 0;
  const diff = userValue - expected;

  // 1. Vernier radius trap (entered Diameter D instead of r = D/2)
  if (question.trapKind === 'vernier_radius' && Math.abs(ratio - 2) < 0.08) {
    return {
      passed: false,
      errorPercent: evalRes.errorPercent,
      headlineEn: 'Classic Exam Trap: Diameter vs Radius!',
      headlineAr: 'فخ الامتحان الشهير: القطر بدل نصف القطر!',
      diagnosisEn:
        'You entered the full Diameter (D). The question asks for Radius r = D / 2 — divide your reading by 2!',
      diagnosisAr:
        'أنت أدخلت القطر بالكامل (D) وليس نصف القطر! اقسم القراءة على 2 لحساب r = D / 2.',
    };
  }

  // 2. Vernier cm vs mm (factor of 10 off)
  if (
    (question.trapKind === 'vernier_cm_mm' || question.experimentId === 'vernier') &&
    (Math.abs(ratio - 0.1) < 0.015 || Math.abs(ratio - 10) < 0.4)
  ) {
    return {
      passed: false,
      errorPercent: evalRes.errorPercent,
      headlineEn: 'Unit Scale Trap (cm vs mm)!',
      headlineAr: 'انتبه للوحدة (cm مقابل mm)!',
      diagnosisEn:
        ratio < 1
          ? 'Your value is 10× too small — you likely entered cm instead of mm (1 cm = 10 mm).'
          : 'Your value is 10× too large — you likely entered mm instead of cm (divide by 10).',
      diagnosisAr:
        ratio < 1
          ? 'القيمة أصغر بـ 10 مرات — غالباً كتبت بالسنتيمتر بدل المليمتر (اضرب في 10).'
          : 'القيمة أكبر بـ 10 مرات — غالباً كتبت بالمليمتر بدل السنتيمتر (اقسم على 10).',
    };
  }

  // 3. Micrometer 0.50 mm lower half-tick trap!
  if (
    (question.trapKind === 'micro_half_mm' || question.experimentId === 'micrometer') &&
    Math.abs(Math.abs(diff) - 0.5) < 0.04
  ) {
    const missedHalf = diff < 0;
    return {
      passed: false,
      errorPercent: evalRes.errorPercent,
      headlineEn: 'Micrometer 0.50 mm Half-Tick Trap!',
      headlineAr: 'فخ شرطة النصف مليمتر (0.50 mm) في الميكرومتر!',
      diagnosisEn: missedHalf
        ? 'You missed the lower 0.50 mm half-tick visible below the datum line! Add +0.50 mm to your reading.'
        : 'You added +0.50 mm, but the lower half-tick is NOT exposed past the last whole mm here. Subtract 0.50 mm.',
      diagnosisAr: missedHalf
        ? 'نسيت شرطة النصف مليمتر السفلية (0.50 mm) الظاهرة أسفل الخط المرجعي! أضف +0.50 mm للقراءة.'
        : 'أضفت 0.50 mm بالخطأ — الشرطة السفلية غير ظاهرة بعد آخر مليمتر كامل في هذه القراءة، اطرح 0.50 mm.',
    };
  }

  // 4. Ohm's Law mA -> A conversion trap (off by factor of 1000)
  if (
    (question.trapKind === 'ohm_ma_to_a' || question.experimentId === 'ohm') &&
    (Math.abs(ratio - 0.001) < 0.0002 || Math.abs(ratio - 1000) < 40)
  ) {
    return {
      passed: false,
      errorPercent: evalRes.errorPercent,
      headlineEn: 'Milliamp (mA → A) Conversion Trap!',
      headlineAr: 'فخ تحويل المللي أمبير (mA إلى A)!',
      diagnosisEn:
        ratio < 1
          ? 'Your value is 1000× too small! Convert Ammeter mA to Amperes (÷ 1000) before computing R = V / I, or multiply A by 1000 for mA.'
          : 'Your value is 1000× too large! Check your mA ↔ A conversion (1 A = 1000 mA).',
      diagnosisAr:
        ratio < 1
          ? 'الرقم أصغر بـ 1000 مرة! حوّل التيار من mA إلى A بالقسمة على 1000 قبل حساب R = V / I (أو اضرب في 1000 عند طلب mA).'
          : 'الرقم أكبر بـ 1000 مرة! راجع التحويل بين الأمبير والمللي أمبير (1 A = 1000 mA).',
    };
  }

  // 5. Ohm's Law Series vs Parallel mix-up
  if (question.trapKind === 'ohm_series_parallel') {
    const r1 = question.applyState.ohmR1Ohm ?? 100;
    const r2 = question.applyState.ohmR2Ohm ?? 200;
    const seriesR = r1 + r2;
    const parallelR = (r1 * r2) / (r1 + r2);
    if (
      question.applyState.ohmMode === 'parallel' &&
      Math.abs(userValue - seriesR) / seriesR < 0.06
    ) {
      return {
        passed: false,
        errorPercent: evalRes.errorPercent,
        headlineEn: 'Series vs Parallel Formula Mix-Up!',
        headlineAr: 'خلط بين قانون التوالي وقانون التوازي!',
        diagnosisEn: `You calculated R₁ + R₂ = ${seriesR} Ω (Series). For PARALLEL use R_p = (R₁·R₂)/(R₁+R₂) — always smaller than the smallest resistor!`,
        diagnosisAr: `أنت جمعت المقاومتين (${seriesR} Ω) وده قانون التوالي! في التوازي نستخدم R_p = (R₁·R₂)/(R₁+R₂) وتكون أصغر من أصغر مقاومة.`,
      };
    }
    if (
      question.applyState.ohmMode === 'series' &&
      Math.abs(userValue - parallelR) / parallelR < 0.06
    ) {
      return {
        passed: false,
        errorPercent: evalRes.errorPercent,
        headlineEn: 'Parallel vs Series Formula Mix-Up!',
        headlineAr: 'خلط بين قانون التوازي وقانون التوالي!',
        diagnosisEn: `You used the Parallel formula (${parallelR.toFixed(1)} Ω). In SERIES, resistances simply add: R_s = R₁ + R₂.`,
        diagnosisAr: `أنت استخدمت قانون التوازي! في التوصيل على التوالي المقاومات تُجمع مباشرة: R_s = R₁ + R₂.`,
      };
    }
  }

  // 6. Hooke's Law cm -> m (100x) or g -> kg (1000x) unit error
  if (
    (question.trapKind === 'hooke_units' || question.experimentId === 'hooke') &&
    (Math.abs(ratio - 0.01) < 0.002 ||
      Math.abs(ratio - 100) < 6 ||
      Math.abs(ratio - 1000) < 60)
  ) {
    return {
      passed: false,
      errorPercent: evalRes.errorPercent,
      headlineEn: 'SI Unit Conversion Trap (g→kg / cm→m)!',
      headlineAr: 'فخ تحويل الوحدات (جرام→كجم أو سم→متر)!',
      diagnosisEn:
        'Check your SI conversions: mass must be in kg (g ÷ 1000) and extension Δx in meters (cm ÷ 100) before computing k = F_W / Δx.',
      diagnosisAr:
        'راجع تحويل الوحدات للنظام الدولي: حوّل الكتلة لكيلوجرام (÷ 1000) والاستطالة Δx لمتر (÷ 100) قبل حساب k = F_W / Δx.',
    };
  }

  // 7. Pendulum: entered t_10 (10 oscillations) or T^2 instead of T
  if (
    (question.trapKind === 'pendulum_ten_osc' || question.experimentId === 'pendulum') &&
    Math.abs(ratio - 10) < 0.6
  ) {
    return {
      passed: false,
      errorPercent: evalRes.errorPercent,
      headlineEn: '10 Oscillations (t₁₀) vs Single Period (T)!',
      headlineAr: 'أدخلت زمن 10 ذبذبات بدل الزمن الدوري لذبذبة واحدة!',
      diagnosisEn:
        'Your answer is 10× too large — you entered t₁₀. Divide by 10 to get the period T of ONE oscillation.',
      diagnosisAr:
        'الرقم أكبر 10 مرات — ده زمن 10 ذبذبات (t₁₀). اقسم على 10 عشان تجيب الزمن الدوري T لذبذبة واحدة.',
    };
  }

  if (
    question.experimentId === 'pendulum' &&
    expected > 0.4 &&
    Math.abs(userValue - expected * expected) / (expected * expected) < 0.06
  ) {
    return {
      passed: false,
      errorPercent: evalRes.errorPercent,
      headlineEn: 'You Entered T² Instead of T!',
      headlineAr: 'نسيت أخذ الجذر التربيعي (أدخلت T² بدل T)!',
      diagnosisEn:
        'Remember T = 2π √(L / g). Take the square root to get T in seconds.',
      diagnosisAr:
        'تذكر أن T = 2π √(L / g) — خذ الجذر التربيعي للحصول على الزمن الدوري T بالثانية.',
    };
  }

  // 8. Dielectric: nF / mm powers-of-10 trap or inverse 1/k
  if (
    (question.trapKind === 'dielectric_units' || question.experimentId === 'dielectric') &&
    expected > 1.2 &&
    Math.abs(userValue - 1 / expected) < 0.04
  ) {
    return {
      passed: false,
      errorPercent: evalRes.errorPercent,
      headlineEn: 'Inverted Ratio (C₀ / C instead of C / C₀)!',
      headlineAr: 'قلبت الكسر (حسبت C₀ / C بدل C / C₀)!',
      diagnosisEn:
        'Dielectric constant k is ALWAYS ≥ 1. Compute k = C / C₀ = (C · d) / (ε₀ · A).',
      diagnosisAr:
        'ثابت العزل k دائماً أكبر من أو يساوي 1! احسب k = C / C₀ = (C · d) / (ε₀ · A).',
    };
  }

  // 9. Generic directional coaching (too high / too low)
  const directionEn = userValue > expected ? 'too high' : 'too low';
  const directionAr = userValue > expected ? 'أكبر من الصحيح' : 'أصغر من الصحيح';

  return {
    passed: false,
    errorPercent: evalRes.errorPercent,
    headlineEn: `Not quite yet — ${evalRes.errorPercent}% ${directionEn}.`,
    headlineAr: `لسه مش مظبوطة — إجابتك ${directionAr} بنسبة ${evalRes.errorPercent}%.`,
    diagnosisEn: 'Double-check the live 3D instrument reading and use the Hint if you want a nudge.',
    diagnosisAr: 'راجع قراءة الجهاز الـ 3D أو القوانين واستخدم زر التلميح لو محتاج مساعدة.',
  };
}

export interface InteractiveRuleResult {
  rule: InteractiveCheckRule;
  met: boolean;
  actualDisplay: string;
}

export interface InteractiveCheckOutcome {
  passed: boolean;
  results: InteractiveRuleResult[];
  summaryEn: string;
  summaryAr: string;
}

/**
 * Verifies whether the student physically configured the 3D apparatus
 * to satisfy every requirement of a hands-on lab mission.
 */
export function verifyInteractiveTask(
  question: LabQuestion,
  simState: LabSimState
): InteractiveCheckOutcome {
  const rules = question.interactRules ?? [];
  const results: InteractiveRuleResult[] = rules.map((rule) => {
    const actual = simState[rule.field];
    let met = false;

    if (rule.expectedEquals !== undefined) {
      met = actual === rule.expectedEquals;
    } else if (rule.expectedNumber !== undefined && typeof actual === 'number') {
      const tol = rule.tolerance ?? 0.05;
      met = Math.abs(actual - rule.expectedNumber) <= tol;
    } else if (rule.minNumber !== undefined && typeof actual === 'number') {
      met = actual >= rule.minNumber;
    }

    let actualDisplay = String(actual);
    if (typeof actual === 'boolean') {
      actualDisplay = actual ? 'ON / Active' : 'OFF';
    } else if (typeof actual === 'number') {
      actualDisplay = Number.isInteger(actual) ? String(actual) : actual.toFixed(2);
    }

    return { rule, met, actualDisplay };
  });

  const passedCount = results.filter((r) => r.met).length;
  const passed = results.length > 0 && passedCount === results.length;

  return {
    passed,
    results,
    summaryEn: passed
      ? '3D Apparatus Setup Verified! You nailed every lab condition.'
      : `${passedCount} of ${results.length} lab conditions matched — adjust the highlighted controls on the 3D bench.`,
    summaryAr: passed
      ? 'تم التحقق من ضبط الجهاز الـ 3D بنجاح! نفذت كل خطوات المعمل بدقة.'
      : `تحقق ${passedCount} من ${results.length} شروط — عدّل العناصر غير المكتملة على الجهاز الـ 3D واضغط تحقق تاني.`,
  };
}

export interface ExperimentMasteryStat {
  experimentId: ExperimentId;
  total: number;
  passed: number;
  percent: number;
}

export interface MasterySummary {
  totalQuestions: number;
  passedQuestions: number;
  overallPercent: number;
  byExperiment: Record<ExperimentId, ExperimentMasteryStat>;
  weakestExperiments: ExperimentId[];
}

const ALL_EXPERIMENTS: ExperimentId[] = [
  'vernier',
  'micrometer',
  'hooke',
  'pendulum',
  'dielectric',
  'ohm',
];

export function computeMasterySummary(
  allQuestions: LabQuestion[],
  passedIdsByExperiment: Record<ExperimentId, string[]>
): MasterySummary {
  const byExperiment = {} as Record<ExperimentId, ExperimentMasteryStat>;
  let totalQuestions = 0;
  let passedQuestions = 0;

  for (const expId of ALL_EXPERIMENTS) {
    const expQs = allQuestions.filter((q) => q.experimentId === expId);
    const passedSet = new Set(passedIdsByExperiment[expId] ?? []);
    const passed = expQs.filter((q) => passedSet.has(q.id)).length;
    const total = expQs.length;
    const percent = total > 0 ? Math.round((passed / total) * 100) : 0;

    byExperiment[expId] = { experimentId: expId, total, passed, percent };
    totalQuestions += total;
    passedQuestions += passed;
  }

  const overallPercent =
    totalQuestions > 0 ? Math.round((passedQuestions / totalQuestions) * 100) : 0;

  const weakestExperiments = ALL_EXPERIMENTS.filter(
    (id) => byExperiment[id].percent < 100
  ).sort((a, b) => byExperiment[a].percent - byExperiment[b].percent);

  return {
    totalQuestions,
    passedQuestions,
    overallPercent,
    byExperiment,
    weakestExperiments,
  };
}
