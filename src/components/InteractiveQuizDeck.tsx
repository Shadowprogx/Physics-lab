import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  HelpCircle,
  Play,
  Wrench,
  XCircle,
} from 'lucide-react';
import { getQuestionsForExperiment } from '../data/questionBank';
import {
  evaluateNumericWithDiagnosis,
  verifyInteractiveTask,
  type InteractiveCheckOutcome,
  type NumericCheckOutcome,
} from '../physics/quizEngine';
import type {
  CameraPreset,
  ExperimentId,
  LabQuestion,
  LabSimState,
  PlayerProgress,
} from '../physics/types';

type QuizFilter = 'all' | 'calc' | 'hands_on' | 'concept';

const EXP_SHORT_LABEL: Record<ExperimentId, string> = {
  vernier: '01-A Vernier',
  micrometer: '01-B Micrometer',
  hooke: "02 Hooke's Law",
  pendulum: '03 Pendulum',
  dielectric: '04 Dielectric',
  ohm: "05 Ohm's Law",
};

interface InteractiveQuizDeckProps {
  experimentId: ExperimentId;
  simState: LabSimState;
  progress: PlayerProgress;
  activeQuestionId: string | null;
  onSelectQuestion: (question: LabQuestion) => void;
  onApplyProof: (patch: Partial<LabSimState>, camera?: CameraPreset) => void;
  onMarkPassed: (experimentId: ExperimentId, questionId: string) => void;
  onFailSound: () => void;
}

/**
 * Per-Experiment Interactive 6-Question Quiz Deck.
 * Strictly scoped to the active experiment's page:
 * - Numeric 3D reading/calculation with Smart Physics Mistake Diagnosis
 * - Hands-On 3D Apparatus Mission with live checklist verification
 * - Predict-Observe-Explain & Viva MCQs with Live 3D Proof demonstration
 */
export function InteractiveQuizDeck({
  experimentId,
  simState,
  progress,
  activeQuestionId,
  onSelectQuestion,
  onApplyProof,
  onMarkPassed,
  onFailSound,
}: InteractiveQuizDeckProps) {
  const [filter, setFilter] = useState<QuizFilter>('all');
  const [showHint, setShowHint] = useState(false);
  const [revealSolution, setRevealSolution] = useState(false);
  const [answerInput, setAnswerInput] = useState('');
  const [numericOutcome, setNumericOutcome] = useState<NumericCheckOutcome | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [interactOutcome, setInteractOutcome] = useState<InteractiveCheckOutcome | null>(null);
  const [proofApplied, setProofApplied] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const pool = getQuestionsForExperiment(experimentId);

  const filteredPool = pool.filter((q) => {
    if (filter === 'all') return true;
    if (filter === 'calc') return q.kind === 'numeric';
    if (filter === 'hands_on') return q.kind === 'interact';
    return q.kind === 'mcq';
  });

  const activeList = filteredPool.length > 0 ? filteredPool : pool;
  const currentQuestion =
    activeList.find((q) => q.id === activeQuestionId) ?? activeList[0];

  // Reset local answer UI whenever question changes
  useEffect(() => {
    setShowHint(false);
    setRevealSolution(false);
    setAnswerInput('');
    setNumericOutcome(null);
    setSelectedOptionId(null);
    setInteractOutcome(null);
    setProofApplied(false);
  }, [currentQuestion?.id]);

  // Compute live checklist state for hands-on missions so checkboxes update as the student moves sliders!
  const liveInteractPreview =
    currentQuestion?.kind === 'interact'
      ? verifyInteractiveTask(currentQuestion, simState)
      : null;

  const labPassedCount = pool.filter((q) =>
    progress.stations[experimentId].examPassedIds.includes(q.id)
  ).length;
  const labMasteryPercent =
    pool.length > 0 ? Math.round((labPassedCount / pool.length) * 100) : 0;

  const isQuestionPassed = (q: LabQuestion) =>
    progress.stations[q.experimentId].examPassedIds.includes(q.id);

  if (!currentQuestion) return null;

  const currentIdx = activeList.findIndex((q) => q.id === currentQuestion.id);
  const nextQuestion =
    activeList.length > 1
      ? activeList[(currentIdx + 1) % activeList.length]
      : null;

  const handleNumericSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(answerInput.replace(',', '.'));
    if (Number.isNaN(num)) {
      setNumericOutcome({
        passed: false,
        errorPercent: 100,
        headlineEn: 'Enter a numeric value first.',
        headlineAr: 'أدخل رقماً أولاً قبل التحقق.',
      });
      return;
    }
    const res = evaluateNumericWithDiagnosis(currentQuestion, num);
    setNumericOutcome(res);
    if (res.passed) {
      setRevealSolution(true);
      onMarkPassed(currentQuestion.experimentId, currentQuestion.id);
    } else {
      setShakeKey((k) => k + 1);
      onFailSound();
    }
  };

  const handlePickMcq = (optionId: string) => {
    setSelectedOptionId(optionId);
    if (optionId === currentQuestion.correctOptionId) {
      setRevealSolution(true);
      onMarkPassed(currentQuestion.experimentId, currentQuestion.id);
    } else {
      setShakeKey((k) => k + 1);
      onFailSound();
    }
  };

  const handleVerifyInteract = () => {
    const res = verifyInteractiveTask(currentQuestion, simState);
    setInteractOutcome(res);
    if (res.passed) {
      setRevealSolution(true);
      onMarkPassed(currentQuestion.experimentId, currentQuestion.id);
    } else {
      setShakeKey((k) => k + 1);
      onFailSound();
    }
  };

  const handleWatchProof = () => {
    if (!currentQuestion.proofState) return;
    setProofApplied(true);
    onApplyProof(currentQuestion.proofState, currentQuestion.proofCamera);
  };

  const mcqPassed =
    currentQuestion.kind === 'mcq' &&
    selectedOptionId === currentQuestion.correctOptionId;

  const showDeepExplanation =
    revealSolution ||
    numericOutcome?.passed ||
    mcqPassed ||
    interactOutcome?.passed;

  const categoryText =
    currentQuestion.kind === 'interact'
      ? '3D Mission'
      : currentQuestion.category === 'viva'
      ? 'Oral / Viva'
      : currentQuestion.category === 'concept'
      ? 'Predict & Prove'
      : currentQuestion.category === 'reading'
      ? '3D Reading'
      : 'Calculation';

  return (
    <div className="space-y-3">
      {/* Per-Experiment Quiz Progress Bar (Scoped Strictly to Current Lab) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">
            {EXP_SHORT_LABEL[experimentId]} Quiz
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            <span className="text-emerald-400 font-bold">{labPassedCount}</span>/{pool.length} Mastered
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${labMasteryPercent}%` }}
          />
        </div>
      </div>

      {/* Question Type Filter */}
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#070b14] p-1 border border-slate-800/80">
            {(
              [
                ['all', 'All'],
                ['calc', 'Read/Calc'],
                ['hands_on', '3D Task'],
                ['concept', 'Viva'],
              ] as [QuizFilter, string][]
            ).map(([fId, label]) => (
              <button
                key={fId}
                type="button"
                onClick={() => {
                  setFilter(fId);
                  const nextPool = pool.filter((q) => {
                    if (fId === 'all') return true;
                    if (fId === 'calc') return q.kind === 'numeric';
                    if (fId === 'hands_on') return q.kind === 'interact';
                    return q.kind === 'mcq';
                  });
                  if (nextPool[0]) onSelectQuestion(nextPool[0]);
                }}
                className={`h-7 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filter === fId
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Question Number Strip */}
          <div className="flex flex-wrap items-center gap-1.5">
            {activeList.map((q, idx) => {
              const passed = isQuestionPassed(q);
              const isActive = q.id === currentQuestion.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelectQuestion(q)}
                  aria-label={`Question ${idx + 1}: ${q.titleEn}`}
                  className={`h-7 min-w-[34px] inline-flex items-center justify-center gap-1 rounded-lg px-2 font-mono text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : passed
                      ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-[#0d1424] border border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{idx + 1}</span>
                  {passed && !isActive && (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* ACTIVE QUESTION CARD */}
          <div
            key={currentQuestion.id}
            className="fx-panel-in rounded-xl border border-slate-800/90 bg-[#0d1424] p-4 space-y-3.5"
          >
            {/* Clean Unboxed Metadata Header */}
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span>
                Q{currentIdx + 1}/{activeList.length} · {categoryText} ·{' '}
                {EXP_SHORT_LABEL[currentQuestion.experimentId]}
              </span>
              {isQuestionPassed(currentQuestion) && (
                <span className="text-emerald-400 font-bold">Mastered</span>
              )}
            </div>

            {/* Bilingual Question Prompt */}
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-white leading-snug">
                {currentQuestion.promptEn}
              </h3>
              <p dir="rtl" className="font-ar text-xs text-cyan-200/95 leading-relaxed">
                {currentQuestion.promptAr}
              </p>
            </div>

            {/* TYPE A: NUMERIC READING / CALCULATION */}
            {currentQuestion.kind === 'numeric' && (
              <form onSubmit={handleNumericSubmit} className="space-y-2.5">
                <div className="flex gap-2">
                  <input
                    id="exam-answer-input"
                    type="number"
                    step="any"
                    placeholder={`Answer (${currentQuestion.unit ?? ''})`}
                    value={answerInput}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none tabular-nums"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Check
                  </button>
                </div>

                {numericOutcome && (
                  <div
                    key={numericOutcome.passed ? 'ok' : `err-${shakeKey}`}
                    className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                      numericOutcome.passed
                        ? 'fx-success-pop border-emerald-500/45 bg-emerald-500/10 text-emerald-200'
                        : 'fx-shake border-amber-500/45 bg-amber-500/10 text-amber-100'
                    }`}
                  >
                    <div className="flex items-start gap-2 font-bold">
                      {numericOutcome.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <span>{numericOutcome.headlineEn}</span>
                    </div>
                    <div dir="rtl" className="font-ar text-[11px] opacity-95">
                      {numericOutcome.headlineAr}
                    </div>
                    {numericOutcome.diagnosisEn && (
                      <div className="pt-1.5 border-t border-amber-500/20 space-y-1">
                        <p className="text-xs text-slate-100 leading-relaxed">
                          {numericOutcome.diagnosisEn}
                        </p>
                        {numericOutcome.diagnosisAr && (
                          <p dir="rtl" className="font-ar text-xs text-amber-200 leading-relaxed">
                            {numericOutcome.diagnosisAr}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </form>
            )}

            {/* TYPE B: HANDS-ON 3D BENCH MISSION */}
            {currentQuestion.kind === 'interact' && liveInteractPreview && (
              <div className="space-y-2.5">
                <div className="rounded-lg border border-slate-800 bg-[#070b14] p-2.5 space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-cyan-400">
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Live 3D Bench Checklist</span>
                  </div>
                  {liveInteractPreview.results.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        {item.met ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-600 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className={item.met ? 'text-emerald-300 font-semibold' : 'text-slate-300'}>
                            {item.rule.labelEn}
                          </div>
                          <div dir="rtl" className="font-ar text-[11px] text-slate-400">
                            {item.rule.labelAr}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {item.actualDisplay}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleVerifyInteract}
                  className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-xs font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify 3D Setup</span>
                </button>

                {interactOutcome && (
                  <div
                    key={interactOutcome.passed ? 'ok' : `err-${shakeKey}`}
                    className={`rounded-xl border p-3 text-xs space-y-1 ${
                      interactOutcome.passed
                        ? 'fx-success-pop border-emerald-500/45 bg-emerald-500/10 text-emerald-200'
                        : 'fx-shake border-amber-500/45 bg-amber-500/10 text-amber-100'
                    }`}
                  >
                    <div className="font-bold">{interactOutcome.summaryEn}</div>
                    <div dir="rtl" className="font-ar text-[11px] opacity-95">
                      {interactOutcome.summaryAr}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TYPE C / D: CONCEPTUAL PREDICT & ORAL VIVA MCQ */}
            {currentQuestion.kind === 'mcq' && currentQuestion.options && (
              <div className="space-y-2">
                {currentQuestion.options.map((opt) => {
                  const isChosen = selectedOptionId === opt.id;
                  const isCorrect = opt.id === currentQuestion.correctOptionId;
                  let styleClass =
                    'border-slate-800 bg-[#070b14] text-slate-200 hover:border-blue-500/60 hover:bg-[#0c162b]';
                  if (selectedOptionId) {
                    if (isChosen && isCorrect) {
                      styleClass =
                        'border-emerald-500/70 bg-emerald-500/15 text-emerald-100';
                    } else if (isChosen && !isCorrect) {
                      styleClass = 'border-rose-500/70 bg-rose-500/15 text-rose-100';
                    } else if (isCorrect && revealSolution) {
                      styleClass =
                        'border-emerald-500/50 bg-emerald-500/10 text-emerald-200';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePickMcq(opt.id)}
                      className={`w-full text-left rounded-xl border p-3 transition-colors cursor-pointer space-y-1 ${styleClass}`}
                    >
                      <div className="flex items-start justify-between gap-2 text-xs font-semibold leading-snug">
                        <span>
                          <span className="font-mono uppercase text-blue-400 mr-1.5">
                            {opt.id}.
                          </span>
                          {opt.textEn}
                        </span>
                        {isChosen && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                        {isChosen && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                      </div>
                      <div dir="rtl" className="font-ar text-[11px] text-slate-400 leading-relaxed">
                        {opt.textAr}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Utility Row: Hint + Reveal Solution */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-blue-400 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
              </button>

              {!showDeepExplanation && (
                <button
                  type="button"
                  onClick={() => setRevealSolution(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Show Deep Explanation</span>
                </button>
              )}
            </div>

            {showHint && (
              <div className="rounded-lg border border-slate-800 bg-[#070b14] p-2.5 space-y-1 text-xs">
                <p className="text-slate-300 leading-relaxed">{currentQuestion.hintEn}</p>
                <p dir="rtl" className="font-ar text-slate-400 leading-relaxed">
                  {currentQuestion.hintAr}
                </p>
              </div>
            )}

            {/* DEEP FIRST-PRINCIPLES SOLUTION + LIVE 3D PROOF BUTTON */}
            {showDeepExplanation && (
              <div className="fx-panel-in rounded-xl border border-blue-500/40 bg-[#091326] p-3.5 space-y-3">
                <div className="space-y-1.5">
                  <div className="font-mono text-[11px] font-bold text-cyan-400">
                    Step-by-Step Derivation · الحل خطوة بخطوة
                  </div>
                  <div className="space-y-1 font-mono text-[11px] text-slate-200 break-words">
                    {currentQuestion.solutionStepsEn.map((st, i) => (
                      <div key={i}>• {st}</div>
                    ))}
                  </div>
                  <div
                    dir="rtl"
                    className="font-ar text-xs text-slate-300 space-y-1 pt-1.5 border-t border-slate-800/80"
                  >
                    {currentQuestion.solutionStepsAr.map((st, i) => (
                      <div key={i}>• {st}</div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg bg-[#070b14] border border-emerald-500/30 p-2.5 space-y-1">
                  <div className="font-mono text-[11px] font-bold text-emerald-400">
                    Deep Physics Insight · الفهم العميق
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {currentQuestion.deepTakeawayEn}
                  </p>
                  <p dir="rtl" className="font-ar text-xs text-cyan-200/90 leading-relaxed">
                    {currentQuestion.deepTakeawayAr}
                  </p>
                </div>

                {/* Live 3D Proof button for conceptual MCQs */}
                {currentQuestion.proofState && (
                  <button
                    type="button"
                    onClick={handleWatchProof}
                    className={`w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      proofApplied
                        ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                        : 'bg-cyan-500/15 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>
                      {proofApplied
                        ? 'Live 3D Proof Active — Replay'
                        : currentQuestion.proofLabelEn ?? 'Watch Live Proof on 3D'}
                    </span>
                  </button>
                )}

                {nextQuestion && (
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(nextQuestion)}
                    className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-xs font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer"
                  >
                    <span>
                      Next Question ({(currentIdx + 1) % activeList.length + 1}/
                      {activeList.length})
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
    </div>
  );
}
