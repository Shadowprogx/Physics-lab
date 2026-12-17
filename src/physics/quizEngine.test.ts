import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_SIM_STATE } from '../data/experiments';
import {
  DEEP_INTUITION_CARDS,
  QUESTION_BANK,
  getQuestionsForExperiment,
} from '../data/questionBank';
import {
  computeMasterySummary,
  evaluateNumericWithDiagnosis,
  verifyInteractiveTask,
} from './quizEngine';
import type { ExperimentId } from './types';

const ALL_EXPERIMENTS: ExperimentId[] = [
  'vernier',
  'micrometer',
  'hooke',
  'pendulum',
  'dielectric',
  'ohm',
];

test('Question Bank has 36 well-formed bilingual questions (6 per experiment)', () => {
  assert.equal(QUESTION_BANK.length, 36);
  const ids = new Set<string>();
  for (const exp of ALL_EXPERIMENTS) {
    const qs = getQuestionsForExperiment(exp);
    assert.equal(qs.length, 6, `Expected 6 questions for ${exp}`);
    assert.ok(qs.some((q) => q.kind === 'numeric'), `${exp} must have numeric questions`);
    assert.ok(qs.some((q) => q.kind === 'interact'), `${exp} must have hands-on 3D mission`);
    assert.ok(qs.some((q) => q.kind === 'mcq'), `${exp} must have conceptual/viva MCQs`);
    assert.equal(DEEP_INTUITION_CARDS[exp].length, 3, `Expected 3 intuition cards for ${exp}`);
  }

  for (const q of QUESTION_BANK) {
    assert.ok(!ids.has(q.id), `Duplicate question id: ${q.id}`);
    ids.add(q.id);
    assert.ok(q.promptEn.length > 10 && q.promptAr.length > 10);
    assert.ok(q.deepTakeawayEn.length > 10 && q.deepTakeawayAr.length > 10);
    if (q.kind === 'numeric') {
      assert.ok(typeof q.expectedValue === 'number' && Number.isFinite(q.expectedValue));
      assert.ok(q.unit && q.unit.length > 0);
    } else if (q.kind === 'mcq') {
      assert.ok(q.options && q.options.length >= 3);
      assert.ok(q.options.some((o) => o.id === q.correctOptionId));
    } else if (q.kind === 'interact') {
      assert.ok(q.interactRules && q.interactRules.length >= 2);
    }
  }
});

test('Mistake Diagnosis catches Micrometer 0.50 mm half-tick trap', () => {
  const q = QUESTION_BANK.find((x) => x.id === 'q_m_halftrap')!;
  // Student misses the 0.50 mm lower tick on 7.72 mm and types 7.22
  const missed = evaluateNumericWithDiagnosis(q, 7.22);
  assert.equal(missed.passed, false);
  assert.match(missed.headlineEn, /0\.50 mm Half-Tick/i);
  assert.match(missed.diagnosisAr ?? '', /0\.50 mm/);

  // Student enters exact 7.72
  const ok = evaluateNumericWithDiagnosis(q, 7.72);
  assert.equal(ok.passed, true);
});

test('Mistake Diagnosis catches Vernier Diameter vs Radius trap', () => {
  const q = QUESTION_BANK.find((x) => x.id === 'q_v_radius')!;
  const res = evaluateNumericWithDiagnosis(q, 30.1);
  assert.equal(res.passed, false);
  assert.match(res.headlineEn, /Diameter vs Radius/i);
});

test('Mistake Diagnosis catches Ohm Series vs Parallel mix-up & mA->A trap', () => {
  const qPar = QUESTION_BANK.find((x) => x.id === 'q_o_par_req')!;
  const resSeries = evaluateNumericWithDiagnosis(qPar, 300);
  assert.equal(resSeries.passed, false);
  assert.match(resSeries.headlineEn, /Series vs Parallel/i);

  const qSerCurr = QUESTION_BANK.find((x) => x.id === 'q_o_ser_curr')!;
  const resAmps = evaluateNumericWithDiagnosis(qSerCurr, 0.02);
  assert.equal(resAmps.passed, false);
  assert.match(resAmps.headlineEn, /Milliamp/i);
});

test('Mistake Diagnosis catches Hooke SI unit trap & Pendulum t_10 trap', () => {
  const qHooke = QUESTION_BANK.find((x) => x.id === 'q_h_calc_k')!;
  const resHooke = evaluateNumericWithDiagnosis(qHooke, 0.25);
  assert.equal(resHooke.passed, false);
  assert.match(resHooke.headlineEn, /Unit Conversion/i);

  const qPend = QUESTION_BANK.find((x) => x.id === 'q_p_period86')!;
  const resTenOsc = evaluateNumericWithDiagnosis(qPend, 18.6);
  assert.equal(resTenOsc.passed, false);
  assert.match(resTenOsc.headlineEn, /10 Oscillations/i);
});

test('Hands-On 3D Task Verifier validates Vernier and Ohm missions accurately', () => {
  const qOhm = QUESTION_BANK.find((x) => x.id === 'q_o_task')!;
  // Initial starting state fails
  const failState = { ...INITIAL_SIM_STATE, ...qOhm.applyState };
  const failRes = verifyInteractiveTask(qOhm, failState);
  assert.equal(failRes.passed, false);

  // Target state passes all 5 rules
  const passState = {
    ...failState,
    ohmPowerOn: true,
    ohmMode: 'parallel' as const,
    ohmR1Ohm: 100,
    ohmR2Ohm: 200,
    ohmVoltageV: 6.0,
  };
  const passRes = verifyInteractiveTask(qOhm, passState);
  assert.equal(passRes.passed, true);
  assert.equal(passRes.results.every((r) => r.met), true);
});

test('Mastery summary calculates exact per-experiment percentages and weakest list', () => {
  const summary = computeMasterySummary(QUESTION_BANK, {
    vernier: ['q_v_read1', 'q_v_radius', 'q_v_circum', 'q_v_task', 'q_v_concept', 'q_v_viva'],
    micrometer: ['q_m_halftrap', 'q_m_nohalf'],
    hooke: [],
    pendulum: ['q_p_period86'],
    dielectric: [],
    ohm: ['q_o_par_req', 'q_o_ser_curr', 'q_o_par_branch'],
  });
  assert.equal(summary.totalQuestions, 36);
  assert.equal(summary.passedQuestions, 12);
  assert.equal(summary.overallPercent, 33);
  assert.equal(summary.byExperiment.vernier.percent, 100);
  assert.equal(summary.byExperiment.ohm.percent, 50);
  assert.ok(!summary.weakestExperiments.includes('vernier'));
  assert.equal(summary.weakestExperiments[0], 'hooke');
});
