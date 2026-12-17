import { useState, type RefObject } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Lightbulb,
  LineChart,
  LocateFixed,
  PanelRightClose,
  Play,
  Trash2,
  Trophy,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import {
  BILINGUAL_EXAMPLES,
  BILINGUAL_GUIDE,
} from '../data/bilingualGuide';
import {
  BOOK_EXAMPLES,
  DIELECTRIC_MATERIALS,
  EXPERIMENTS,
  EXPERIMENT_YOUTUBE_LINKS,
} from '../data/experiments';
import { DEEP_INTUITION_CARDS } from '../data/questionBank';
import {
  calculateCapacitorMetrics,
  calculateCylinderMetrics,
  calculateOhmCircuit,
  estimateGravityFromPendulum,
  fitHookeSpringConstant,
  fitOhmResistance,
} from '../physics/calculations';
import type {
  BookExample,
  CameraPreset,
  ExperimentId,
  LabQuestion,
  LabSimState,
  PlayerProgress,
} from '../physics/types';
import { InteractiveQuizDeck } from './InteractiveQuizDeck';
import { LabChartSvg } from './LabChartSvg';
import { LabVideoPlayer, hasLabVideo } from './LabVideoPlayer';
import { LiveFormulaIntuition } from './LiveFormulaIntuition';

export type BenchModeTab = 'simulate' | 'explore' | 'examples' | 'quiz' | 'video';

interface StudyAndExamDrawerProps {
  open: boolean;
  activeTab: BenchModeTab;
  experimentId: ExperimentId;
  simState: LabSimState;
  progress: PlayerProgress;
  activeExample: BookExample | null;
  activeQuestionId: string | null;
  highlightedPartNum: number | null;
  drawerScrollRef?: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onChangeTab: (tab: BenchModeTab) => void;
  onApplyExample: (ex: BookExample) => void;
  onClearActiveExample: () => void;
  onHighlightPart: (partNum: number) => void;
  onSelectQuestion: (question: LabQuestion) => void;
  onApplyBenchDemo: (patch: Partial<LabSimState>, camera?: CameraPreset) => void;
  onMarkQuestionPassed: (experimentId: ExperimentId, questionId: string) => void;
  onSubmitExamFail: () => void;
  onClearReadings: () => void;
}

interface ActiveExampleCardProps {
  example: BookExample;
  nextExample: BookExample | null;
  onApplyExample: (ex: BookExample) => void;
  onClear: () => void;
}

export function ActiveExampleCard({
  example,
  nextExample,
  onApplyExample,
  onClear,
}: ActiveExampleCardProps) {
  const bi = BILINGUAL_EXAMPLES[example.id];
  return (
    <div
      key={example.id}
      className="fx-panel-in rounded-xl border border-blue-500/60 bg-[#0e1930] p-3.5 space-y-2.5 shadow-lg shadow-blue-950/35"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-cyan-400">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="truncate">3D LIVE · {example.badgeEn}</span>
          </div>
          <div className="mt-0.5 text-sm font-bold text-white leading-snug">
            {bi?.titleEn ?? example.titleAr}
          </div>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label="Dismiss active example"
          className="text-slate-400 hover:text-white cursor-pointer p-0.5 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p
        dir="rtl"
        className="font-ar text-xs text-cyan-200/95 bg-[#070d1b] rounded-lg px-3 py-2 border border-slate-800/90 leading-relaxed"
      >
        {bi?.liveActionAr ?? example.descriptionAr}
      </p>

      <div className="rounded-lg bg-[#070b14] border border-slate-800/90 p-2.5 font-mono text-[11px] text-slate-200 space-y-1 break-words">
        {example.formulaSteps.map((step, i) => (
          <div key={i}>{step}</div>
        ))}
        <div className="pt-1.5 border-t border-slate-800 font-bold text-emerald-400">
          ⇒ {example.finalResult}
        </div>
      </div>

      {nextExample && (
        <button
          type="button"
          onClick={() => onApplyExample(nextExample)}
          className="w-full h-8 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600/20 border border-blue-500/40 text-xs font-bold text-blue-300 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
        >
          <span className="truncate">
            Next Example:{' '}
            {BILINGUAL_EXAMPLES[nextExample.id]?.titleEn.split('—')[0] ??
              nextExample.badgeEn}
          </span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      )}
    </div>
  );
}

/**
 * Interactive Bilingual Learning & Per-Experiment Quiz Panel.
 * Zero XP, Zero Stars, Zero Horizontal Overflow.
 */
export function StudyAndExamDrawer({
  open,
  activeTab,
  experimentId,
  simState,
  progress,
  activeExample,
  activeQuestionId,
  highlightedPartNum,
  drawerScrollRef,
  onClose,
  onChangeTab,
  onApplyExample,
  onClearActiveExample,
  onHighlightPart,
  onSelectQuestion,
  onApplyBenchDemo,
  onMarkQuestionPassed,
  onSubmitExamFail,
  onClearReadings,
}: StudyAndExamDrawerProps) {
  const [guideSubTab, setGuideSubTab] = useState<'why' | 'parts' | 'method' | 'traps'>('why');
  const [expandedWhyId, setExpandedWhyId] = useState<string | null>(null);

  if (!open) return null;

  const meta = EXPERIMENTS[experimentId];
  const biGuide = BILINGUAL_GUIDE[experimentId];
  const examples = BOOK_EXAMPLES[experimentId];
  const intuitionCards = DEEP_INTUITION_CARDS[experimentId];
  const stationProgress = progress.stations[experimentId];
  const hasExclusiveVideo = hasLabVideo(experimentId);
  const resolvedTab: BenchModeTab =
    activeTab === 'video' && !hasExclusiveVideo ? 'simulate' : activeTab;

  const hookeFit = fitHookeSpringConstant(simState.hookeReadings);
  const gravityFit = estimateGravityFromPendulum(simState.pendulumReadings);
  const ohmFit = fitOhmResistance(simState.ohmReadings);
  const sheetCyl = calculateCylinderMetrics(30.1, 55.9);

  const activeDielectric =
    DIELECTRIC_MATERIALS.find((m) => m.id === simState.dielectricMaterialId) ??
    DIELECTRIC_MATERIALS[2];
  const liveCap = calculateCapacitorMetrics(
    simState.capacitorDiameterMm,
    simState.capacitorSeparationMm,
    activeDielectric.k,
    simState.dielectricInserted
  );
  const liveOhm = calculateOhmCircuit(
    simState.ohmVoltageV,
    simState.ohmR1Ohm,
    simState.ohmR2Ohm,
    simState.ohmMode,
    simState.ohmPowerOn
  );

  const activeExampleIdx = activeExample
    ? examples.findIndex((e) => e.id === activeExample.id)
    : -1;
  const nextExample =
    activeExampleIdx >= 0 && examples.length > 1
      ? examples[(activeExampleIdx + 1) % examples.length]
      : null;

  const sampleDatasetExample =
    examples.find(
      (ex) =>
        (ex.applyState.hookeReadings && ex.applyState.hookeReadings.length > 0) ||
        (ex.applyState.pendulumReadings && ex.applyState.pendulumReadings.length > 0) ||
        (ex.applyState.ohmReadings && ex.applyState.ohmReadings.length > 0)
    ) ?? examples[0];

  return (
    <aside
      aria-label="Study Panel"
      className="w-full lg:w-[425px] xl:w-[460px] shrink-0 flex flex-col border-t lg:border-t-0 lg:border-l border-slate-800/90 bg-[#0b1120] lg:h-full overflow-x-hidden lg:overflow-hidden"
    >
      {/* SINGLE TOP MODE BAR */}
      <div className="shrink-0 border-b border-slate-800/90 bg-[#0d1424] px-3 py-2.5 flex items-center gap-2">
        <div
          className={`flex-1 grid ${
            hasExclusiveVideo ? 'grid-cols-5' : 'grid-cols-4'
          } gap-1 rounded-xl bg-[#070b14] p-1 border border-slate-800/80 min-w-0`}
        >
          {(
            [
              ['simulate', 'Live', LineChart],
              ['explore', 'Guide', BookOpen],
              ['examples', 'Examples', FlaskConical],
              ['quiz', 'Quiz', Trophy],
              ...(hasExclusiveVideo
                ? ([['video', 'Video', Video]] as [BenchModeTab, string, typeof BookOpen][])
                : []),
            ] as [BenchModeTab, string, typeof BookOpen][]
          ).map(([tabId, label, Icon]) => {
            const isActive = resolvedTab === tabId;
            const isVideoTab = tabId === 'video';
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => onChangeTab(tabId)}
                className={`h-8 inline-flex items-center justify-center gap-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap px-1 ${
                  isActive
                    ? isVideoTab
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'bg-blue-600 text-white shadow-sm'
                    : isVideoTab
                      ? 'text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/10'
                      : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Collapse Study Panel"
          className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-[#070b14] text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div
        ref={drawerScrollRef}
        className="lab-scroll lg:flex-1 lg:overflow-y-auto p-3.5 sm:p-4 space-y-3.5 text-sm min-w-0"
      >
        {/* LIVE APPLIED EXAMPLE CARD — Desktop side-by-side right beside the 3D stage (mobile renders it paired directly under the 3D stage!) */}
        {activeExample && resolvedTab !== 'quiz' && resolvedTab !== 'video' && (
          <div className="hidden lg:block">
            <ActiveExampleCard
              example={activeExample}
              nextExample={nextExample}
              onApplyExample={onApplyExample}
              onClear={onClearActiveExample}
            />
          </div>
        )}

        {/* TAB 1: LIVE — REAL-TIME SUBSTITUTED FORMULA INTUITION + DATA & GRAPH */}
        {resolvedTab === 'simulate' && (
          <div className="fx-panel-in space-y-3.5">
            <LiveFormulaIntuition experimentId={experimentId} simState={simState} />

            {experimentId === 'vernier' && (
              <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-slate-200">
                  Lab Sheet Cylinder (h = 55.90, D = 30.10 mm)
                </div>
                <div className="space-y-1.5 text-xs font-mono tabular-nums">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Radius (r = D / 2)</span>
                    <span className="text-cyan-400 font-bold">{sheetCyl.radiusMm.toFixed(2)} mm</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Circumference (2πr)</span>
                    <span className="text-emerald-400 font-bold">
                      {sheetCyl.circumferenceMm.toFixed(2)} mm
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Lateral Area (2πrh)</span>
                    <span className="text-amber-400 font-bold">
                      {sheetCyl.lateralAreaMm2.toFixed(1)} mm²
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Total Area</span>
                    <span className="text-slate-200">{sheetCyl.totalAreaMm2.toFixed(1)} mm²</span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-slate-800 pt-1.5">
                    <span className="text-slate-400">Volume (πr²h)</span>
                    <span className="text-blue-400 font-bold">
                      {sheetCyl.volumeCm3.toFixed(2)} cm³
                    </span>
                  </div>
                </div>
              </div>
            )}

            {experimentId === 'micrometer' && (
              <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-slate-200">
                  Manual Figure 04 Reference Readings
                </div>
                <table className="w-full text-xs font-mono tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-left">
                      <th className="py-1.5">Sleeve</th>
                      <th className="py-1.5">+0.5?</th>
                      <th className="py-1.5">Thimble</th>
                      <th className="py-1.5">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-200">
                    <tr>
                      <td className="py-1.5">7.00</td>
                      <td className="py-1.5 text-slate-500">No</td>
                      <td className="py-1.5">38</td>
                      <td className="py-1.5 text-emerald-400 font-bold">7.38 mm</td>
                    </tr>
                    <tr>
                      <td className="py-1.5">7.00</td>
                      <td className="py-1.5 text-amber-400 font-bold">+0.50</td>
                      <td className="py-1.5">22</td>
                      <td className="py-1.5 text-emerald-400 font-bold">7.72 mm</td>
                    </tr>
                    <tr>
                      <td className="py-1.5">3.00</td>
                      <td className="py-1.5 text-slate-500">No</td>
                      <td className="py-1.5">09</td>
                      <td className="py-1.5 text-emerald-400 font-bold">3.09 mm</td>
                    </tr>
                    <tr>
                      <td className="py-1.5">0.00</td>
                      <td className="py-1.5 text-slate-500">No</td>
                      <td className="py-1.5">29</td>
                      <td className="py-1.5 text-emerald-400 font-bold">0.29 mm</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {experimentId === 'hooke' && (
              <>
                <LabChartSvg
                  titleAr="Force F_W vs Extension Δx"
                  xLabel="Δx [m]"
                  yLabel="F_W [N]"
                  points={simState.hookeReadings.map((r) => ({
                    x: r.deltaXMeters,
                    y: r.forceN,
                  }))}
                  slope={hookeFit.kNPerM}
                  resultBadge={
                    hookeFit.sampleCount > 0
                      ? `k = ${hookeFit.kNPerM.toFixed(2)} N/m`
                      : 'No data'
                  }
                />

                <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-200">
                      Data Table ({simState.hookeReadings.length})
                    </span>
                    {simState.hookeReadings.length > 0 ? (
                      <button
                        type="button"
                        onClick={onClearReadings}
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>
                    ) : (
                      sampleDatasetExample && (
                        <button
                          type="button"
                          onClick={() => onApplyExample(sampleDatasetExample)}
                          className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                        >
                          Load Sample →
                        </button>
                      )
                    )}
                  </div>
                  {simState.hookeReadings.length > 0 && (
                    <table className="w-full text-xs font-mono tabular-nums border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-left">
                          <th className="py-1">m [g]</th>
                          <th className="py-1">F [N]</th>
                          <th className="py-1">x [cm]</th>
                          <th className="py-1">Δx [m]</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-slate-200">
                        {simState.hookeReadings.map((r, i) => (
                          <tr key={i}>
                            <td className="py-1">{r.massGrams}</td>
                            <td className="py-1 text-cyan-400">{r.forceN.toFixed(3)}</td>
                            <td className="py-1">{r.positionCm.toFixed(1)}</td>
                            <td className="py-1 text-emerald-400">{r.deltaXMeters.toFixed(4)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            )}

            {experimentId === 'pendulum' && (
              <>
                <LabChartSvg
                  titleAr="T² vs Thread Length L"
                  xLabel="L [m]"
                  yLabel="T² [s²]"
                  points={simState.pendulumReadings.map((r) => ({
                    x: r.lengthCm / 100,
                    y: r.tSquaredS2,
                  }))}
                  slope={gravityFit.slopeS2PerM}
                  resultBadge={
                    gravityFit.sampleCount > 0
                      ? `g = ${gravityFit.gMPerS2.toFixed(2)} m/s²`
                      : 'No data'
                  }
                />

                <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-200">
                      Data Table ({simState.pendulumReadings.length})
                    </span>
                    {simState.pendulumReadings.length > 0 ? (
                      <button
                        type="button"
                        onClick={onClearReadings}
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>
                    ) : (
                      sampleDatasetExample && (
                        <button
                          type="button"
                          onClick={() => onApplyExample(sampleDatasetExample)}
                          className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                        >
                          Load Sample →
                        </button>
                      )
                    )}
                  </div>
                  {simState.pendulumReadings.length > 0 && (
                    <table className="w-full text-xs font-mono tabular-nums border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-left">
                          <th className="py-1">L [cm]</th>
                          <th className="py-1">m [g]</th>
                          <th className="py-1">T [s]</th>
                          <th className="py-1">T² [s²]</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-slate-200">
                        {simState.pendulumReadings.map((r, i) => (
                          <tr key={i}>
                            <td className="py-1">{r.lengthCm}</td>
                            <td className="py-1">{r.massGrams}</td>
                            <td className="py-1 text-cyan-400">{r.periodS.toFixed(3)}</td>
                            <td className="py-1 text-emerald-400">{r.tSquaredS2.toFixed(3)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            )}

            {experimentId === 'dielectric' && (
              <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-slate-200">
                  Live Capacitor Parameters
                </div>
                <div className="space-y-1.5 text-xs font-mono tabular-nums">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Plate Area A = π(D/2)²</span>
                    <span className="text-slate-100">{liveCap.areaM2.toFixed(5)} m²</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Air Capacitance C₀</span>
                    <span className="text-cyan-400">{liveCap.c0NanoF.toFixed(4)} nF</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Measured C</span>
                    <span className="text-emerald-400 font-bold">
                      {liveCap.cNanoF.toFixed(4)} nF
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-slate-800 pt-1.5">
                    <span className="text-slate-400">k = (C · d) / (ε₀ · A)</span>
                    <span className="text-amber-400 font-bold">
                      {liveCap.computedK.toFixed(2)}
                    </span>
                  </div>
                </div>

                {simState.dielectricReadings.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">
                        Recorded ({simState.dielectricReadings.length})
                      </span>
                      <button
                        type="button"
                        onClick={onClearReadings}
                        className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                    <table className="w-full text-xs font-mono tabular-nums border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-left">
                          <th className="py-1">Sample</th>
                          <th className="py-1">d [mm]</th>
                          <th className="py-1">C [nF]</th>
                          <th className="py-1">k</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-slate-200">
                        {simState.dielectricReadings.map((r, i) => (
                          <tr key={i}>
                            <td className="py-1">{r.materialNameAr}</td>
                            <td className="py-1">{r.separationMm.toFixed(1)}</td>
                            <td className="py-1 text-cyan-400">{r.capacitanceNf.toFixed(3)}</td>
                            <td className="py-1 text-emerald-400 font-bold">
                              {r.computedK.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {experimentId === 'ohm' && (
              <>
                <LabChartSvg
                  titleAr="Voltage V vs Current I"
                  xLabel="I [A]"
                  yLabel="V [V]"
                  points={simState.ohmReadings.map((r) => ({
                    x: r.currentMa / 1000,
                    y: r.voltageV,
                  }))}
                  slope={ohmFit.resistanceOhm}
                  resultBadge={
                    ohmFit.sampleCount > 0
                      ? `R_eq = ${ohmFit.resistanceOhm.toFixed(2)} Ω`
                      : 'No data'
                  }
                />

                <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-1.5 text-xs font-mono tabular-nums">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">R₁ ({liveOhm.r1Ohm} Ω)</span>
                    <span className="text-slate-100">
                      {liveOhm.v1.toFixed(2)} V · {liveOhm.i1Ma.toFixed(1)} mA
                    </span>
                  </div>
                  {simState.ohmMode !== 'single' && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">R₂ ({liveOhm.r2Ohm} Ω)</span>
                      <span className="text-slate-100">
                        {liveOhm.v2.toFixed(2)} V · {liveOhm.i2Ma.toFixed(1)} mA
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2 border-t border-slate-800 pt-1.5">
                    <span className="text-slate-400">R_eq ({simState.ohmMode})</span>
                    <span className="text-emerald-400 font-bold">
                      {liveOhm.rEqOhm.toFixed(2)} Ω
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-200">
                      V–I Table ({simState.ohmReadings.length})
                    </span>
                    {simState.ohmReadings.length > 0 ? (
                      <button
                        type="button"
                        onClick={onClearReadings}
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>
                    ) : (
                      sampleDatasetExample && (
                        <button
                          type="button"
                          onClick={() => onApplyExample(sampleDatasetExample)}
                          className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                        >
                          Load Sample →
                        </button>
                      )
                    )}
                  </div>
                  {simState.ohmReadings.length > 0 && (
                    <table className="w-full text-xs font-mono tabular-nums border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-left">
                          <th className="py-1">Mode</th>
                          <th className="py-1">V [V]</th>
                          <th className="py-1">I [mA]</th>
                          <th className="py-1">R_eq [Ω]</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-slate-200">
                        {simState.ohmReadings.map((r, i) => (
                          <tr key={i}>
                            <td className="py-1 uppercase text-slate-400">{r.mode}</td>
                            <td className="py-1 text-cyan-400">{r.voltageV.toFixed(2)}</td>
                            <td className="py-1 text-emerald-400">{r.currentMa.toFixed(1)}</td>
                            <td className="py-1 text-amber-400 font-bold">
                              {r.resistanceOhm.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: GUIDE — YOUTUBE TUTORIAL + DEEP WHY INTUITION + PARTS + LAWS + EXAM TRAPS */}
        {resolvedTab === 'explore' && (
          <div className="fx-panel-in space-y-3.5">
            <a
              href={EXPERIMENT_YOUTUBE_LINKS[experimentId].url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-gradient-to-r from-rose-950/40 via-[#121627] to-[#0d1424] p-3 transition-colors hover:border-rose-400/70"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/15 text-rose-400 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                  <Youtube className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {EXPERIMENT_YOUTUBE_LINKS[experimentId].labelEn}
                  </div>
                  <div dir="rtl" className="font-ar text-[11px] text-rose-200/90 truncate">
                    {EXPERIMENT_YOUTUBE_LINKS[experimentId].labelAr}
                  </div>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-rose-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </a>

            <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#070b14] p-1 border border-slate-800/80">
              {(
                [
                  ['why', 'Deep Why'],
                  ['parts', 'Parts'],
                  ['method', 'Laws'],
                  ['traps', 'Traps'],
                ] as const
              ).map(([sub, label]) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setGuideSubTab(sub)}
                  className={`h-7 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    guideSubTab === sub
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* SUB-TAB 1: DEEP WHY? — INTERACTIVE FIRST-PRINCIPLES CARDS + 3D DEMO */}
            {guideSubTab === 'why' && (
              <div className="space-y-3">
                {intuitionCards.map((card, idx) => {
                  const isOpen = expandedWhyId === card.id || (expandedWhyId === null && idx === 0);
                  return (
                    <div
                      key={card.id}
                      className="rounded-xl border border-slate-800/90 bg-[#0d1424] overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedWhyId(isOpen ? '__none__' : card.id)
                        }
                        className="w-full text-left p-3.5 space-y-1.5 hover:bg-slate-800/40 transition-colors cursor-pointer"
                      >
                        <div className="flex items-start gap-2.5">
                          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-xs font-bold text-white leading-snug">
                              {card.questionEn}
                            </div>
                            <div
                              dir="rtl"
                              className="font-ar text-xs text-cyan-300/95 leading-relaxed"
                            >
                              {card.questionAr}
                            </div>
                          </div>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-800/80 space-y-2.5 bg-[#09101f]">
                          <div className="space-y-1">
                            <div className="text-xs font-bold text-emerald-400 leading-snug">
                              {card.shortAnswerEn}
                            </div>
                            <div
                              dir="rtl"
                              className="font-ar text-xs font-semibold text-emerald-300/90 leading-relaxed"
                            >
                              {card.shortAnswerAr}
                            </div>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed">
                            {card.whyEn}
                          </p>
                          <p
                            dir="rtl"
                            className="font-ar text-xs text-slate-300/95 leading-relaxed"
                          >
                            {card.whyAr}
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              onApplyBenchDemo(card.demoState, card.demoCamera)
                            }
                            className="w-full h-8 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600/20 border border-blue-500/45 text-xs font-bold text-blue-300 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{card.demoLabelEn}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {guideSubTab === 'parts' && (
              <div className="space-y-2.5">
                {biGuide.partsEn.map((part) => {
                  const isSelected = highlightedPartNum === part.num;
                  return (
                    <button
                      key={part.num}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onHighlightPart(part.num)}
                      className={`w-full text-left flex items-start gap-3 rounded-xl border p-3 transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? 'border-cyan-400 bg-[#0e1c36] shadow-md shadow-cyan-950/40'
                          : 'border-slate-800/90 bg-[#0d1424] hover:border-blue-500/50 hover:bg-[#10192e]'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full border flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5 transition-colors ${
                          isSelected
                            ? 'border-cyan-300 bg-cyan-400 text-slate-950'
                            : 'border-blue-500/40 bg-blue-500/10 text-blue-400'
                        }`}
                      >
                        {part.num}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">{part.nameEn}</span>
                          <LocateFixed
                            className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                              isSelected ? 'text-cyan-400' : 'text-slate-600'
                            }`}
                          />
                        </div>
                        <div className="text-xs text-slate-400 leading-relaxed">
                          {part.descEn}
                        </div>
                        <div dir="rtl" className="font-ar text-xs text-cyan-300/90 leading-relaxed">
                          {part.descAr}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {guideSubTab === 'method' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="font-mono text-[11px] font-bold text-cyan-400">
                    Key Formulas · القوانين الأساسية
                  </div>
                  {meta.keyFormulas.map((f, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3 space-y-1"
                    >
                      <div className="font-mono text-xs font-bold text-blue-300 break-words">
                        {f.formula}
                      </div>
                      <div dir="rtl" className="font-ar text-xs text-slate-400">
                        {f.labelAr}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[11px] font-bold text-cyan-400">
                    Procedure · خطوات العمل
                  </div>
                  {biGuide.procedureEn.map((stepEn, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3 space-y-1.5"
                    >
                      <div className="flex gap-2 text-xs text-slate-200 leading-relaxed">
                        <span className="font-mono font-bold text-blue-400 shrink-0">
                          {i + 1}.
                        </span>
                        <span>{stepEn}</span>
                      </div>
                      {meta.procedureStepsAr[i] && (
                        <p dir="rtl" className="font-ar text-xs text-slate-400 leading-relaxed">
                          {meta.procedureStepsAr[i]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {guideSubTab === 'traps' && (
              <div className="space-y-2.5">
                {biGuide.examTipsEn.map((tipEn, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3.5 space-y-2"
                  >
                    <div className="flex items-start gap-2 text-xs text-amber-100 leading-relaxed">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{tipEn}</span>
                    </div>
                    {meta.examTipsAr[i] && (
                      <p dir="rtl" className="font-ar text-xs text-amber-200/85 leading-relaxed">
                        {meta.examTipsAr[i]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: EXAMPLES — INTERACTIVE 3D CARDS */}
        {resolvedTab === 'examples' && (
          <div className="fx-panel-in space-y-3">
            {examples.map((ex) => {
              const biEx = BILINGUAL_EXAMPLES[ex.id];
              const done = stationProgress.completedExamples.includes(ex.id);
              const isSelected = activeExample?.id === ex.id;
              return (
                <div
                  key={ex.id}
                  className={`rounded-xl border p-3.5 transition-all duration-200 space-y-2.5 ${
                    isSelected
                      ? 'border-blue-500 bg-[#101c36] shadow-md shadow-blue-950/40'
                      : 'border-slate-800/90 bg-[#0d1424] hover:border-slate-700 hover:bg-[#10182b]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] font-semibold text-cyan-400">
                        {ex.badgeEn}
                      </div>
                      <h4 className="font-bold text-white text-sm leading-snug">
                        {biEx?.titleEn ?? ex.titleAr}
                      </h4>
                    </div>
                    {done && (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                        aria-label="Done"
                      />
                    )}
                  </div>

                  <p dir="rtl" className="font-ar text-xs text-slate-400 leading-relaxed">
                    {ex.descriptionAr}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-mono text-xs font-bold text-emerald-400 truncate">
                      {ex.finalResult}
                    </span>

                    <button
                      type="button"
                      onClick={() => onApplyExample(ex)}
                      className={`h-8 inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold cursor-pointer transition-all duration-150 active:scale-[0.96] shrink-0 ${
                        isSelected
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-blue-600 text-white hover:bg-blue-500 shadow-sm shadow-blue-600/30'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isSelected ? 'Replay' : 'Run on 3D'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: PER-EXPERIMENT INTERACTIVE QUIZ */}
        {resolvedTab === 'quiz' && (
          <InteractiveQuizDeck
            experimentId={experimentId}
            simState={simState}
            progress={progress}
            activeQuestionId={activeQuestionId}
            onSelectQuestion={onSelectQuestion}
            onApplyProof={onApplyBenchDemo}
            onMarkPassed={onMarkQuestionPassed}
            onFailSound={onSubmitExamFail}
          />
        )}

        {/* TAB 5 (EXCLUSIVE TO HOOKE'S LAW & OHM'S LAW): REAL LAB EXPLANATION VIDEO */}
        {hasLabVideo(experimentId) && resolvedTab === 'video' && (
          <LabVideoPlayer
            experimentId={experimentId}
            onApplyBenchDemo={onApplyBenchDemo}
            onOpenLiveGraph={() => onChangeTab('simulate')}
          />
        )}
      </div>
    </aside>
  );
}
