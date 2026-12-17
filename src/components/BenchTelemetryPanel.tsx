import {
  Lock,
  Minus,
  Pause,
  Play,
  Plus,
  Power,
  RotateCcw,
  Save,
  Unlock,
  Zap,
} from 'lucide-react';
import { DIELECTRIC_MATERIALS, HOOKE_SPRINGS } from '../data/experiments';
import {
  calculateCapacitorMetrics,
  calculateHookePoint,
  calculateMicrometerReading,
  calculateOhmCircuit,
  calculatePendulumPeriod,
  calculateVernierReading,
} from '../physics/calculations';
import type {
  ExperimentId,
  LabSimState,
  MicrometerSample,
  OhmCircuitMode,
  VernierWorkpiece,
} from '../physics/types';
import { MicrometerOpticalLens, VernierOpticalLens } from './OpticalScaleLens';

interface BenchTelemetryPanelProps {
  experimentId: ExperimentId;
  simState: LabSimState;
  hideAnswerForExam: boolean;
  pendulumLive: { angleDeg: number; elapsedS: number; oscCount: number };
  onUpdateSim: (patch: Partial<LabSimState>) => void;
  onMicrometerRatchet: (deltaMm: number) => void;
  onHookeAddMass: (deltaGrams: number) => void;
  onHookeRecord: () => void;
  onPendulumRelease: () => void;
  onPendulumToggleStopwatch: () => void;
  onPendulumResetStopwatch: () => void;
  onPendulumRecord: () => void;
  onDielectricToggleInsert: () => void;
  onDielectricRecord: () => void;
  onOhmRecord: () => void;
}

/**
 * Modeled directly after Screenshot 2:
 *  1. Glowing dark-emerald digital LCD measurement bar
 *  2. 3 color-coded metric breakdown cards (Cyan | Green | Amber top accents)
 *  3. Formula ribbon + compact precision controls & 2D Optical Magnifier
 */
export function BenchTelemetryPanel({
  experimentId,
  simState,
  hideAnswerForExam,
  pendulumLive,
  onUpdateSim,
  onMicrometerRatchet,
  onHookeAddMass,
  onHookeRecord,
  onPendulumRelease,
  onPendulumToggleStopwatch,
  onPendulumResetStopwatch,
  onPendulumRecord,
  onDielectricToggleInsert,
  onDielectricRecord,
  onOhmRecord,
}: BenchTelemetryPanelProps) {
  const vernier = calculateVernierReading(simState.vernierMm, 0.05);
  const micro = calculateMicrometerReading(simState.micrometerMm);

  const activeSpring =
    HOOKE_SPRINGS.find((s) => s.id === simState.hookeSpringId) ?? HOOKE_SPRINGS[0];
  const hooke = calculateHookePoint(
    simState.hookeMassGrams,
    activeSpring.x0Cm,
    activeSpring.kNPerM
  );

  const pendulum = calculatePendulumPeriod(simState.pendulumLengthCm);

  const activeDielectric =
    DIELECTRIC_MATERIALS.find((m) => m.id === simState.dielectricMaterialId) ??
    DIELECTRIC_MATERIALS[2];
  const cap = calculateCapacitorMetrics(
    simState.capacitorDiameterMm,
    simState.capacitorSeparationMm,
    activeDielectric.k,
    simState.dielectricInserted
  );

  const ohm = calculateOhmCircuit(
    simState.ohmVoltageV,
    simState.ohmR1Ohm,
    simState.ohmR2Ohm,
    simState.ohmMode,
    simState.ohmPowerOn
  );

  // Build dynamic LCD readout + 3 breakdown cards + formula strip per experiment
  let lcdLabel = 'MEASUREMENT';
  let lcdValue = '';
  let lcdUnit = '';
  let card1 = { title: '', value: '', sub: '' };
  let card2 = { title: '', value: '', sub: '' };
  let card3 = { title: '', value: '', sub: '' };
  let formulaLine = '';

  if (experimentId === 'vernier') {
    lcdLabel = 'MEASUREMENT';
    lcdValue = hideAnswerForExam ? '??.??' : vernier.totalMm.toFixed(2);
    lcdUnit = 'mm';
    card1 = {
      title: 'MSR',
      value: hideAnswerForExam ? '??' : String(vernier.mainScaleMm),
      sub: 'mm · Main Scale',
    };
    card2 = {
      title: 'VSR',
      value: hideAnswerForExam ? '??' : String(vernier.vernierDivision),
      sub: hideAnswerForExam ? 'Check align' : `+${vernier.vernierFractionMm.toFixed(2)} mm`,
    };
    card3 = { title: 'LC', value: '0.05', sub: 'mm (1/20)' };
    formulaLine = 'TR = MSR + (VSR × LC)';
  } else if (experimentId === 'micrometer') {
    lcdLabel = 'MEASUREMENT';
    lcdValue = hideAnswerForExam ? '?.??' : micro.totalMm.toFixed(2);
    lcdUnit = 'mm';
    card1 = {
      title: 'SLEEVE',
      value: hideAnswerForExam ? '?.?' : micro.sleeveReadingMm.toFixed(2),
      sub: hideAnswerForExam
        ? 'Check 0.5 mm'
        : micro.hasHalfMm
        ? `${micro.sleeveWholeMm}.0 + 0.50`
        : `${micro.sleeveWholeMm}.0 mm`,
    };
    card2 = {
      title: 'THIMBLE',
      value: hideAnswerForExam ? '??' : String(micro.thimbleDivision).padStart(2, '0'),
      sub: hideAnswerForExam ? '× 0.01 mm' : `+${(micro.thimbleDivision * 0.01).toFixed(2)} mm`,
    };
    card3 = { title: 'LC', value: '0.01', sub: 'mm (0.5/50)' };
    formulaLine = 'TR = Sleeve + (Thimble × 0.01)';
  } else if (experimentId === 'hooke') {
    lcdLabel = 'EXTENSION Δx';
    lcdValue = hooke.deltaXCm.toFixed(2);
    lcdUnit = 'cm';
    card1 = {
      title: 'FORCE F_W',
      value: hooke.forceN.toFixed(3),
      sub: `N (${simState.hookeMassGrams} g)`,
    };
    card2 = {
      title: 'POINTER x',
      value: hooke.positionCm.toFixed(2),
      sub: `cm (x₀=${activeSpring.x0Cm.toFixed(0)})`,
    };
    card3 = {
      title: 'SPRING k',
      value: hideAnswerForExam ? '??.?' : activeSpring.kNPerM.toFixed(1),
      sub: 'N/m',
    };
    formulaLine = 'F_W = k · Δx';
  } else if (experimentId === 'pendulum') {
    lcdLabel = 'PERIOD T';
    lcdValue = hideAnswerForExam ? '?.??' : pendulum.periodS.toFixed(3);
    lcdUnit = 's';
    card1 = {
      title: 'LENGTH L',
      value: String(simState.pendulumLengthCm),
      sub: `cm (${(simState.pendulumLengthCm / 100).toFixed(2)} m)`,
    };
    card2 = {
      title: 'STOPWATCH',
      value: pendulumLive.elapsedS.toFixed(2),
      sub: `${pendulumLive.oscCount}/10 osc`,
    };
    card3 = {
      title: 'MASS m',
      value: String(simState.pendulumMassGrams),
      sub: 'g (No effect on T)',
    };
    formulaLine = 'T = 2π √(L / g)';
  } else if (experimentId === 'dielectric') {
    lcdLabel = 'CAPACITANCE C';
    lcdValue = cap.cNanoF.toFixed(3);
    lcdUnit = 'nF';
    card1 = {
      title: 'AIR C₀',
      value: cap.c0NanoF.toFixed(3),
      sub: `nF (D=${simState.capacitorDiameterMm}mm)`,
    };
    card2 = {
      title: 'CONSTANT k',
      value: hideAnswerForExam ? '?.??' : cap.computedK.toFixed(2),
      sub: simState.dielectricInserted ? activeDielectric.nameEn : 'Air (k=1)',
    };
    card3 = {
      title: 'GAP d',
      value: simState.capacitorSeparationMm.toFixed(1),
      sub: 'mm',
    };
    formulaLine = 'k = (C · d) / (ε₀ · A) = C / C₀';
  } else {
    lcdLabel = ohm.powerOn ? 'CURRENT · VOLTAGE' : 'DC SUPPLY OFF';
    lcdValue = `${ohm.totalCurrentMa.toFixed(1)} mA  |  ${ohm.voltageV.toFixed(2)}`;
    lcdUnit = 'V';
    card1 = {
      title: 'VOLTAGE V',
      value: ohm.voltageV.toFixed(2),
      sub: 'V · Parallel',
    };
    card2 = {
      title: 'CURRENT I',
      value: ohm.totalCurrentMa.toFixed(1),
      sub: 'mA · Series',
    };
    card3 = {
      title: 'EQUIV. R_eq',
      value: hideAnswerForExam ? '??.??' : ohm.rEqOhm.toFixed(2),
      sub: `Ω · ${simState.ohmMode.toUpperCase()}`,
    };
    formulaLine =
      simState.ohmMode === 'series'
        ? 'R_s = R₁ + R₂'
        : simState.ohmMode === 'parallel'
        ? '1/R_p = 1/R₁ + 1/R₂'
        : 'V = I · R';
  }

  return (
    <div className="space-y-2.5">
      {/* 1. Glowing Emerald Digital LCD Strip + Inline Formula */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-[#061611] px-3.5 py-2.5 min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.12em] text-emerald-400/90 uppercase whitespace-nowrap">
            {lcdLabel}
          </span>
          <span className="hidden sm:inline text-slate-700">|</span>
          <span className="hidden sm:inline font-mono text-xs text-blue-300/90 truncate">
            {formulaLine}
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 font-mono tabular-nums min-w-0">
          <span
            className="text-lg sm:text-[26px] font-extrabold tracking-wide text-emerald-400 leading-none whitespace-nowrap"
            style={{ textShadow: '0 0 16px rgba(34, 197, 94, 0.35)' }}
          >
            {lcdValue}
          </span>
          <span className="text-xs font-bold text-emerald-300/80">{lcdUnit}</span>
        </div>
      </div>

      {/* 2. Three Color-Accented Metric Breakdown Cards (Cyan | Emerald | Amber) */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-slate-800/90 border-t-2 border-t-cyan-400 bg-[#0c1322] px-3 py-2 text-center">
          <div className="font-mono text-[10px] font-bold tracking-wider text-cyan-400 uppercase">
            {card1.title}
          </div>
          <div className="mt-0.5 font-mono text-lg font-extrabold text-white tabular-nums leading-tight">
            {card1.value}
          </div>
          <div className="text-[11px] text-slate-400 truncate">{card1.sub}</div>
        </div>

        <div className="rounded-xl border border-slate-800/90 border-t-2 border-t-emerald-400 bg-[#0c1322] px-3 py-2 text-center">
          <div className="font-mono text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
            {card2.title}
          </div>
          <div className="mt-0.5 font-mono text-lg font-extrabold text-white tabular-nums leading-tight">
            {card2.value}
          </div>
          <div className="text-[11px] text-slate-400 truncate">{card2.sub}</div>
        </div>

        <div className="rounded-xl border border-slate-800/90 border-t-2 border-t-amber-400 bg-[#0c1322] px-3 py-2 text-center">
          <div className="font-mono text-[10px] font-bold tracking-wider text-amber-400 uppercase">
            {card3.title}
          </div>
          <div className="mt-0.5 font-mono text-lg font-extrabold text-white tabular-nums leading-tight">
            {card3.value}
          </div>
          <div className="text-[11px] text-slate-400 truncate">{card3.sub}</div>
        </div>
      </div>

      {/* 3. Interactive Instrument Controls Card */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-3">
        {/* VERNIER CONTROLS */}
        {experimentId === 'vernier' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-center">
            <div className="xl:col-span-6 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="vernier-slider" className="text-xs font-semibold text-slate-200">
                  Slide Vernier Jaw (0 – 120 mm)
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={simState.vernierLocked}
                    onClick={() =>
                      onUpdateSim({
                        vernierMm: Math.max(0, Math.round((simState.vernierMm - 0.05) * 100) / 100),
                      })
                    }
                    className="h-7 rounded-md border border-slate-700 bg-slate-900 px-2 text-xs font-mono text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                  >
                    -0.05
                  </button>
                  <button
                    type="button"
                    disabled={simState.vernierLocked}
                    onClick={() =>
                      onUpdateSim({
                        vernierMm: Math.min(120, Math.round((simState.vernierMm + 0.05) * 100) / 100),
                      })
                    }
                    className="h-7 rounded-md border border-slate-700 bg-slate-900 px-2 text-xs font-mono text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                  >
                    +0.05
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSim({ vernierLocked: !simState.vernierLocked })}
                    className={`h-7 inline-flex items-center gap-1 rounded-md px-2.5 text-xs font-semibold cursor-pointer ${
                      simState.vernierLocked
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    {simState.vernierLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    <span>{simState.vernierLocked ? 'Locked' : 'Lock'}</span>
                  </button>
                </div>
              </div>

              <input
                id="vernier-slider"
                type="range"
                min={0}
                max={120}
                step={0.05}
                disabled={simState.vernierLocked}
                value={simState.vernierMm}
                onChange={(e) => onUpdateSim({ vernierMm: parseFloat(e.target.value) })}
                className="lab-slider w-full disabled:opacity-40"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400">Workpiece:</span>
                {(
                  [
                    ['cylinder_d', 'Cylinder D'],
                    ['cylinder_h', 'Cylinder H'],
                    ['cuboid_l', 'Cuboid'],
                    ['ring', 'Inner Ring'],
                    ['none', 'Empty'],
                  ] as [VernierWorkpiece, string][]
                ).map(([wp, label]) => (
                  <button
                    key={wp}
                    type="button"
                    onClick={() => onUpdateSim({ vernierWorkpiece: wp })}
                    className={`h-7 rounded-md px-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                      simState.vernierWorkpiece === wp
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="xl:col-span-6">
              <VernierOpticalLens mm={simState.vernierMm} hideNumericAnswer={hideAnswerForExam} />
            </div>
          </div>
        )}

        {/* MICROMETER CONTROLS */}
        {experimentId === 'micrometer' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-center">
            <div className="xl:col-span-6 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="micro-slider" className="text-xs font-semibold text-slate-200">
                  Rotate Thimble &amp; Ratchet (0 – 25 mm)
                </label>
                <div className="flex items-center gap-1">
                  {([-0.5, -0.01, 0.01, 0.5] as number[]).map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      disabled={simState.micrometerLocked}
                      onClick={() => onMicrometerRatchet(delta)}
                      className="h-7 rounded-md border border-slate-700 bg-slate-900 px-2 text-xs font-mono text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                    >
                      {delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2)}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onUpdateSim({ micrometerLocked: !simState.micrometerLocked })}
                    className={`h-7 inline-flex items-center gap-1 rounded-md px-2 text-xs font-semibold cursor-pointer ${
                      simState.micrometerLocked
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    {simState.micrometerLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <input
                id="micro-slider"
                type="range"
                min={0}
                max={25}
                step={0.01}
                disabled={simState.micrometerLocked}
                value={simState.micrometerMm}
                onChange={(e) => onUpdateSim({ micrometerMm: parseFloat(e.target.value) })}
                className="lab-slider w-full disabled:opacity-40"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400">Specimen:</span>
                {(
                  [
                    ['wire', 'Iron Wire'],
                    ['plate', 'Metal Plate'],
                    ['ball', 'Steel Ball'],
                    ['none', 'Empty'],
                  ] as [MicrometerSample, string][]
                ).map(([smp, label]) => (
                  <button
                    key={smp}
                    type="button"
                    onClick={() => onUpdateSim({ micrometerSample: smp })}
                    className={`h-7 rounded-md px-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                      simState.micrometerSample === smp
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="xl:col-span-6">
              <MicrometerOpticalLens mm={simState.micrometerMm} hideNumericAnswer={hideAnswerForExam} />
            </div>
          </div>
        )}

        {/* HOOKE'S LAW CONTROLS */}
        {experimentId === 'hooke' && (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-400">Spring:</span>
              {HOOKE_SPRINGS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onUpdateSim({ hookeSpringId: sp.id })}
                  className={`h-8 rounded-lg px-3 text-xs font-semibold cursor-pointer transition-colors ${
                    simState.hookeSpringId === sp.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {sp.id === 'lab_manual'
                    ? 'Lab Soft (k=16)'
                    : sp.id === 'medium_steel'
                    ? 'Medium Steel (k=25)'
                    : 'Stiff Brass (k=40)'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={simState.hookeMassGrams <= 0}
                onClick={() => onHookeAddMass(-20)}
                className="h-8 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
                <span>Remove 20 g</span>
              </button>

              <button
                type="button"
                disabled={simState.hookeMassGrams >= 160}
                onClick={() => onHookeAddMass(20)}
                className="h-8 inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add +20 g Weight</span>
              </button>

              <button
                type="button"
                disabled={simState.hookeMassGrams <= 0}
                onClick={onHookeRecord}
                className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Record ({simState.hookeReadings.length})</span>
              </button>
            </div>
          </div>
        )}

        {/* SIMPLE PENDULUM CONTROLS */}
        {experimentId === 'pendulum' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[240px] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pendulum-length" className="font-semibold text-slate-200">
                  Thread Length L (40 – 100 cm)
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-cyan-400 tabular-nums">
                    {simState.pendulumLengthCm} cm
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateSim({ pendulumLengthCm: 86 })}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-blue-300 hover:bg-slate-800 cursor-pointer"
                  >
                    86 cm (Lab Sheet)
                  </button>
                </div>
              </div>

              <input
                id="pendulum-length"
                type="range"
                min={40}
                max={100}
                step={1}
                value={simState.pendulumLengthCm}
                onChange={(e) => onUpdateSim({ pendulumLengthCm: parseInt(e.target.value, 10) })}
                className="lab-slider w-full"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400">Mass:</span>
              {[40, 80, 120].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdateSim({ pendulumMassGrams: m })}
                  className={`h-8 rounded-lg px-2.5 text-xs font-mono font-bold cursor-pointer ${
                    simState.pendulumMassGrams === m
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {m}g
                </button>
              ))}

              <button
                type="button"
                onClick={onPendulumRelease}
                className="h-8 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
              >
                {simState.pendulumRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{simState.pendulumRunning ? 'Hold' : 'Release'}</span>
              </button>

              <button
                type="button"
                onClick={onPendulumToggleStopwatch}
                className={`h-8 rounded-lg px-3 text-xs font-bold cursor-pointer ${
                  simState.pendulumStopwatchRunning
                    ? 'bg-rose-600 text-white hover:bg-rose-500'
                    : 'bg-blue-600 text-white hover:bg-blue-500'
                }`}
              >
                {simState.pendulumStopwatchRunning ? 'Stop Timer' : 'Start Timer'}
              </button>

              <button
                type="button"
                onClick={onPendulumResetStopwatch}
                aria-label="Reset Stopwatch"
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onPendulumRecord}
                className="h-8 inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Record</span>
              </button>
            </div>
          </div>
        )}

        {/* DIELECTRIC CONSTANT CONTROLS */}
        {experimentId === 'dielectric' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-400">Dielectric:</span>
                {DIELECTRIC_MATERIALS.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() =>
                      onUpdateSim({
                        dielectricMaterialId: mat.id,
                        capacitorSeparationMm: mat.thicknessMm,
                      })
                    }
                    className={`h-7 rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                      simState.dielectricMaterialId === mat.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {mat.nameEn.split(' / ')[0]}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onDielectricToggleInsert}
                  className={`h-7 rounded-lg px-3 text-xs font-bold cursor-pointer ${
                    simState.dielectricInserted
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'bg-blue-600 text-white hover:bg-blue-500'
                  }`}
                >
                  {simState.dielectricInserted ? 'Remove Slab (Air C₀)' : 'Insert Slab (C)'}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSim({ showElectricField: !simState.showElectricField })}
                  className={`h-7 inline-flex items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold cursor-pointer ${
                    simState.showElectricField
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>E-Field</span>
                </button>
                <button
                  type="button"
                  onClick={onDielectricRecord}
                  className="h-7 inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Record</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <label htmlFor="cap-d" className="text-slate-300">Separation / Thickness d</label>
                  <span className="font-mono text-cyan-400 tabular-nums">
                    {simState.capacitorSeparationMm.toFixed(1)} mm
                  </span>
                </div>
                <input
                  id="cap-d"
                  type="range"
                  min={1.5}
                  max={8.0}
                  step={0.1}
                  value={simState.capacitorSeparationMm}
                  onChange={(e) =>
                    onUpdateSim({ capacitorSeparationMm: parseFloat(e.target.value) })
                  }
                  className="lab-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <label htmlFor="cap-dia" className="text-slate-300">Plate Diameter D</label>
                  <span className="font-mono text-cyan-400 tabular-nums">
                    {simState.capacitorDiameterMm} mm
                  </span>
                </div>
                <input
                  id="cap-dia"
                  type="range"
                  min={150}
                  max={240}
                  step={10}
                  value={simState.capacitorDiameterMm}
                  onChange={(e) =>
                    onUpdateSim({ capacitorDiameterMm: parseInt(e.target.value, 10) })
                  }
                  className="lab-slider w-full"
                />
              </div>
            </div>
          </div>
        )}

        {/* OHM'S LAW & SERIES / PARALLEL CONTROLS */}
        {experimentId === 'ohm' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateSim({ ohmPowerOn: !simState.ohmPowerOn })}
                  className={`h-7 inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-bold cursor-pointer ${
                    simState.ohmPowerOn
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{simState.ohmPowerOn ? 'AC Power: ON' : 'AC Power: OFF'}</span>
                </button>

                <span className="text-xs text-slate-400 ml-1">Circuit:</span>
                {(
                  [
                    ['single', 'Single (R₁)'],
                    ['series', 'Series (R₁+R₂)'],
                    ['parallel', 'Parallel (R₁ // R₂)'],
                  ] as [OhmCircuitMode, string][]
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateSim({ ohmMode: mode })}
                    className={`h-7 rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                      simState.ohmMode === mode
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={!simState.ohmPowerOn || simState.ohmVoltageV <= 0}
                onClick={onOhmRecord}
                className="h-7 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Record ({simState.ohmReadings.length})</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-5">
                <div className="flex justify-between text-[11px] mb-1">
                  <label htmlFor="ohm-voltage" className="text-slate-300 font-semibold">
                    DC Supply Dial (0–12 V)
                  </label>
                  <span className="font-mono font-bold text-cyan-400 tabular-nums">
                    {simState.ohmVoltageV.toFixed(1)} V
                  </span>
                </div>
                <input
                  id="ohm-voltage"
                  type="range"
                  min={0}
                  max={12}
                  step={0.5}
                  value={simState.ohmVoltageV}
                  onChange={(e) => onUpdateSim({ ohmVoltageV: parseFloat(e.target.value) })}
                  className="lab-slider w-full"
                />
              </div>

              <div className="sm:col-span-7 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-mono text-slate-400">R₁:</span>
                {[100, 150, 220, 330].map((r) => (
                  <button
                    key={`r1-${r}`}
                    type="button"
                    onClick={() => onUpdateSim({ ohmR1Ohm: r })}
                    className={`h-6 rounded px-2 font-mono font-bold cursor-pointer ${
                      simState.ohmR1Ohm === r
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {r}Ω
                  </button>
                ))}

                {simState.ohmMode !== 'single' && (
                  <>
                    <span className="font-mono text-slate-400 ml-1">R₂:</span>
                    {[100, 200, 220, 330].map((r) => (
                      <button
                        key={`r2-${r}`}
                        type="button"
                        onClick={() => onUpdateSim({ ohmR2Ohm: r })}
                        className={`h-6 rounded px-2 font-mono font-bold cursor-pointer ${
                          simState.ohmR2Ohm === r
                            ? 'bg-cyan-500 text-slate-950'
                            : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        {r}Ω
                      </button>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
