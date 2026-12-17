import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Home,
  PanelRightOpen,
  RotateCcw,
  Tag,
  Volume2,
  VolumeX,
  Youtube,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { BenchTelemetryPanel } from './components/BenchTelemetryPanel';
import { FxBurstOverlay } from './components/FxBurstOverlay';
import { hasLabVideo } from './components/LabVideoPlayer';
import { PauseModal } from './components/StatusModals';
import {
  ActiveExampleCard,
  StudyAndExamDrawer,
  type BenchModeTab,
} from './components/StudyAndExamDrawer';
import { TitleOverlay } from './components/TitleOverlay';
import { BILINGUAL_GUIDE } from './data/bilingualGuide';
import {
  BOOK_EXAMPLES,
  DIELECTRIC_MATERIALS,
  EXPERIMENTS,
  EXPERIMENT_YOUTUBE_LINKS,
  HOOKE_SPRINGS,
  INITIAL_SIM_STATE,
} from './data/experiments';
import {
  QUESTION_BANK,
  getQuestionsForExperiment,
} from './data/questionBank';
import {
  calculateCapacitorMetrics,
  calculateHookePoint,
  calculateOhmCircuit,
  calculatePendulumPeriod,
} from './physics/calculations';
import { loadSafeProgress, saveSafeProgress } from './physics/storageGuard';
import type {
  BookExample,
  CameraPreset,
  ExperimentId,
  GamePhase,
  LabQuestion,
  LabSimState,
  PlayerProgress,
} from './physics/types';
import type { SceneCommandHandle } from './scene/LabSceneCanvas';
import type { PendulumTelemetry } from './scene/buildPendulum';

const loadLabSceneModule = () => import('./scene/LabSceneCanvas');
const LazyLabSceneCanvas = lazy(loadLabSceneModule);

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [phase, setPhase] = useState<GamePhase>(autostart ? 'playing' : 'title');
  const [experimentId, setExperimentId] = useState<ExperimentId>('vernier');
  const [simState, setSimState] = useState<LabSimState>(INITIAL_SIM_STATE);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [showLabels, setShowLabels] = useState(false);

  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<BenchModeTab>('simulate');
  const [activeExample, setActiveExample] = useState<BookExample | null>(null);
  const [highlightedPartNum, setHighlightedPartNum] = useState<number | null>(null);
  const [stagePulse, setStagePulse] = useState(false);
  const [scanKey, setScanKey] = useState(0);
  const [fxBurst, setFxBurst] = useState<{ key: number; variant: 'success' | 'action' }>({
    key: 0,
    variant: 'success',
  });
  const [stageToast, setStageToast] = useState<{
    key: number;
    label: string;
    tone: 'cyan' | 'emerald';
  } | null>(null);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(
    QUESTION_BANK[0]?.id ?? null
  );
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(loadSafeProgress);
  const [pendulumLive, setPendulumLive] = useState<PendulumTelemetry>({
    angleDeg: 22,
    elapsedS: 0,
    oscCount: 0,
  });

  const sceneCmdRef = useRef<SceneCommandHandle | null>(null);
  const workspaceScrollRef = useRef<HTMLDivElement | null>(null);
  const mainStageScrollRef = useRef<HTMLElement | null>(null);
  const drawerScrollRef = useRef<HTMLDivElement | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const prefetched3DRef = useRef(false);

  const prefetch3DScene = useCallback(() => {
    if (prefetched3DRef.current) return;
    prefetched3DRef.current = true;
    void loadLabSceneModule();
  }, []);

  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    saveSafeProgress(progress);
  }, [progress]);

  const showStageToast = useCallback((label: string, tone: 'cyan' | 'emerald' = 'cyan') => {
    setStageToast({ key: Date.now(), label, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setStageToast(null), 1400);
  }, []);

  const scrollTo3DStage = useCallback((triggerScan = true) => {
    workspaceScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    mainStageScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    drawerScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    setStagePulse(true);
    if (triggerScan) {
      setScanKey((k) => k + 1);
    }
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setStagePulse(false), 1100);
  }, []);

  const isQuizMode = phase === 'playing' && sidePanelOpen && activeTab === 'quiz';
  const currentActiveQuestion =
    QUESTION_BANK.find((q) => q.id === activeQuestionId) ??
    getQuestionsForExperiment(experimentId)[0];
  // Hide LCD numeric readout ONLY during numeric exam questions (NOT during hands-on 3D missions!)
  const hideAnswerForExam =
    isQuizMode && currentActiveQuestion?.kind === 'numeric';

  const enterExperiment = useCallback(
    (id: ExperimentId, initialTab: BenchModeTab = 'simulate') => {
      soundEngine.playClick(900);
      const safeTab: BenchModeTab =
        initialTab === 'video' && !hasLabVideo(id) ? 'simulate' : initialTab;
      setExperimentId(id);
      setActiveExample(null);
      setHighlightedPartNum(null);
      setSidePanelOpen(true);
      setActiveTab(safeTab);
      setActiveQuestionId(getQuestionsForExperiment(id)[0]?.id ?? null);
      setCameraPreset('overview');
      setPhase('playing');
    },
    []
  );

  const handleSelectQuestion = useCallback((q: LabQuestion) => {
    soundEngine.playClick(760);
    setActiveQuestionId(q.id);
    setActiveExample(null);
    setSimState((prev) => ({ ...prev, ...q.applyState }));
    const targetCam = q.preferredCamera ?? 'overview';
    setCameraPreset(targetCam);
    sceneCmdRef.current?.setCameraPreset(targetCam);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        enterExperiment('vernier');
        return;
      }
      if (inInput) return;

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (phase === 'playing') setPhase('paused');
        else if (phase === 'paused') setPhase('playing');
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((prev) => {
          const next = !prev;
          soundEngine.muted = next;
          return next;
        });
      } else if (e.key.toLowerCase() === 'l' && phase === 'playing') {
        setShowLabels((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, enterExperiment]);

  const handleUpdateSim = useCallback((patch: Partial<LabSimState>) => {
    setSimState((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleCameraPreset = (preset: CameraPreset) => {
    soundEngine.playClick(640);
    setCameraPreset(preset);
    sceneCmdRef.current?.setCameraPreset(preset);
  };

  const handleHighlightPart = useCallback(
    (partNum: number) => {
      soundEngine.playClick(880);
      if (highlightedPartNum === partNum) {
        setHighlightedPartNum(null);
        setCameraPreset('overview');
        sceneCmdRef.current?.setCameraPreset('overview');
        return;
      }
      setHighlightedPartNum(partNum);
      const part = BILINGUAL_GUIDE[experimentId].partsEn.find((p) => p.num === partNum);
      if (part) {
        if (experimentId === 'dielectric' && partNum === 3) {
          setSimState((s) => ({ ...s, showElectricField: true }));
        }
        sceneCmdRef.current?.focusWorldPoint(part.worldPos, part.cameraOffset);
        sceneCmdRef.current?.triggerEffect('action');
        if (window.innerWidth < 1024) {
          workspaceScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          mainStageScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    },
    [experimentId, highlightedPartNum]
  );

  const handleApplyBenchDemo = useCallback(
    (patch: Partial<LabSimState>, cam?: CameraPreset) => {
      soundEngine.playClick(920);
      setSimState((prev) => ({ ...prev, ...patch }));
      if (cam) {
        setCameraPreset(cam);
        sceneCmdRef.current?.setCameraPreset(cam);
      }
      sceneCmdRef.current?.triggerEffect('action');
      showStageToast('3D Live', 'cyan');
      scrollTo3DStage(true);
    },
    [scrollTo3DStage, showStageToast]
  );

  const handleApplyExample = (ex: BookExample) => {
    soundEngine.playClick(980);
    setSimState((prev) => ({ ...prev, ...ex.applyState }));
    setActiveExample(ex);
    setSidePanelOpen(true);
    setActiveTab('examples');
    const targetCam = ex.preferredCamera ?? 'overview';
    setCameraPreset(targetCam);
    sceneCmdRef.current?.setCameraPreset(targetCam);
    sceneCmdRef.current?.triggerEffect('action');
    showStageToast(ex.badgeEn, 'cyan');
    scrollTo3DStage(true);

    setProgress((prev) => {
      const st = prev.stations[experimentId];
      if (st.completedExamples.includes(ex.id)) return prev;
      return {
        ...prev,
        stations: {
          ...prev.stations,
          [experimentId]: {
            ...st,
            completedExamples: [...st.completedExamples, ex.id],
          },
        },
      };
    });
  };

  const handleMarkQuestionPassed = (expId: ExperimentId, questionId: string) => {
    soundEngine.playSuccess();
    sceneCmdRef.current?.triggerEffect('success');
    setFxBurst((prev) => ({ key: prev.key + 1, variant: 'success' }));
    showStageToast('Correct! إجابة صحيحة', 'emerald');
    setProgress((prev) => {
      const st = prev.stations[expId];
      if (st.examPassedIds.includes(questionId)) return prev;
      return {
        ...prev,
        stations: {
          ...prev.stations,
          [expId]: {
            ...st,
            examPassedIds: [...st.examPassedIds, questionId],
          },
        },
      };
    });
  };

  const handleMicrometerRatchet = (deltaMm: number) => {
    soundEngine.playRatchetClicks(Math.abs(deltaMm) >= 0.4 ? 3 : 1);
    setSimState((prev) => ({
      ...prev,
      micrometerMm: Math.max(
        0,
        Math.min(25, Math.round((prev.micrometerMm + deltaMm) * 100) / 100)
      ),
    }));
  };

  const handleHookeAddMass = (deltaGrams: number) => {
    soundEngine.playWeightClink();
    setSimState((prev) => ({
      ...prev,
      hookeMassGrams: Math.max(0, Math.min(160, prev.hookeMassGrams + deltaGrams)),
    }));
  };

  const handleHookeRecord = () => {
    soundEngine.playMeterBeep();
    sceneCmdRef.current?.triggerEffect('record');
    showStageToast('Hooke Data Point Recorded', 'emerald');
    const spring =
      HOOKE_SPRINGS.find((s) => s.id === simState.hookeSpringId) ?? HOOKE_SPRINGS[0];
    const point = calculateHookePoint(
      simState.hookeMassGrams,
      spring.x0Cm,
      spring.kNPerM
    );
    setSimState((prev) => {
      const filtered = prev.hookeReadings.filter(
        (r) => r.massGrams !== point.massGrams
      );
      const next = [...filtered, point].sort((a, b) => a.massGrams - b.massGrams);
      return { ...prev, hookeReadings: next };
    });
    setSidePanelOpen(true);
    setActiveTab('simulate');
  };

  const handlePendulumRelease = () => {
    soundEngine.playClick(760);
    setSimState((prev) => {
      const nextRunning = !prev.pendulumRunning;
      if (nextRunning) {
        sceneCmdRef.current?.resetPendulumSwing(prev.pendulumAngleDeg);
      }
      return { ...prev, pendulumRunning: nextRunning };
    });
  };

  const handlePendulumToggleStopwatch = () => {
    soundEngine.playMeterBeep();
    setSimState((prev) => ({
      ...prev,
      pendulumRunning: true,
      pendulumStopwatchRunning: !prev.pendulumStopwatchRunning,
    }));
  };

  const handlePendulumResetStopwatch = () => {
    soundEngine.playClick(580);
    sceneCmdRef.current?.resetPendulumStopwatch();
    setPendulumLive((p) => ({ ...p, elapsedS: 0, oscCount: 0 }));
    setSimState((prev) => ({ ...prev, pendulumStopwatchRunning: false }));
  };

  const handlePendulumRecord = () => {
    soundEngine.playMeterBeep();
    sceneCmdRef.current?.triggerEffect('record');
    showStageToast('Pendulum Trial Recorded', 'emerald');
    const theory = calculatePendulumPeriod(simState.pendulumLengthCm);
    const measuredPeriod =
      pendulumLive.oscCount >= 3 && pendulumLive.elapsedS > 0.5
        ? Math.round((pendulumLive.elapsedS / pendulumLive.oscCount) * 1000) / 1000
        : theory.periodS;
    const reading = {
      lengthCm: simState.pendulumLengthCm,
      massGrams: simState.pendulumMassGrams,
      tenOscS: Math.round(measuredPeriod * 10 * 100) / 100,
      periodS: measuredPeriod,
      tSquaredS2: Math.round(measuredPeriod * measuredPeriod * 1000) / 1000,
    };
    setSimState((prev) => {
      const filtered = prev.pendulumReadings.filter(
        (r) => !(r.lengthCm === reading.lengthCm && r.massGrams === reading.massGrams)
      );
      return {
        ...prev,
        pendulumReadings: [...filtered, reading].sort((a, b) => a.lengthCm - b.lengthCm),
      };
    });
    setSidePanelOpen(true);
    setActiveTab('simulate');
  };

  const handleDielectricToggleInsert = () => {
    soundEngine.playClick(860);
    sceneCmdRef.current?.triggerEffect('action');
    setSimState((prev) => ({ ...prev, dielectricInserted: !prev.dielectricInserted }));
  };

  const handleDielectricRecord = () => {
    soundEngine.playMeterBeep();
    sceneCmdRef.current?.triggerEffect('record');
    showStageToast('Dielectric Reading Recorded', 'emerald');
    const mat =
      DIELECTRIC_MATERIALS.find((m) => m.id === simState.dielectricMaterialId) ??
      DIELECTRIC_MATERIALS[2];
    const calc = calculateCapacitorMetrics(
      simState.capacitorDiameterMm,
      simState.capacitorSeparationMm,
      mat.k,
      simState.dielectricInserted
    );
    setSimState((prev) => ({
      ...prev,
      dielectricReadings: [
        ...prev.dielectricReadings,
        {
          materialNameAr: prev.dielectricInserted ? mat.nameEn.split(' / ')[0] : 'Air (C₀)',
          diameterMm: prev.capacitorDiameterMm,
          separationMm: prev.capacitorSeparationMm,
          capacitanceNf: calc.cNanoF,
          computedK: calc.computedK,
        },
      ],
    }));
    setSidePanelOpen(true);
    setActiveTab('simulate');
  };

  const handleOhmRecord = () => {
    soundEngine.playMeterBeep();
    const m = calculateOhmCircuit(
      simState.ohmVoltageV,
      simState.ohmR1Ohm,
      simState.ohmR2Ohm,
      simState.ohmMode,
      simState.ohmPowerOn
    );
    if (!m.powerOn || m.voltageV <= 0) return;
    sceneCmdRef.current?.triggerEffect('record');
    showStageToast(`V–I Recorded (${m.voltageV.toFixed(1)}V · ${m.totalCurrentMa.toFixed(1)}mA)`, 'emerald');
    setSimState((prev) => {
      const filtered = prev.ohmReadings.filter(
        (r) => !(r.mode === m.mode && Math.abs(r.voltageV - m.voltageV) < 0.05)
      );
      return {
        ...prev,
        ohmReadings: [
          ...filtered,
          {
            mode: m.mode,
            voltageV: m.voltageV,
            currentMa: m.totalCurrentMa,
            resistanceOhm: m.rEqOhm,
          },
        ].sort((a, b) => a.voltageV - b.voltageV),
      };
    });
    setSidePanelOpen(true);
    setActiveTab('simulate');
  };

  const handleClearReadings = () => {
    if (experimentId === 'hooke') setSimState((p) => ({ ...p, hookeReadings: [] }));
    if (experimentId === 'pendulum') setSimState((p) => ({ ...p, pendulumReadings: [] }));
    if (experimentId === 'dielectric') setSimState((p) => ({ ...p, dielectricReadings: [] }));
    if (experimentId === 'ohm') setSimState((p) => ({ ...p, ohmReadings: [] }));
  };

  const handleResetCurrentStation = () => {
    soundEngine.playClick(600);
    setActiveExample(null);
    setHighlightedPartNum(null);
    setSimState((prev) => ({
      ...prev,
      vernierMm: experimentId === 'vernier' ? INITIAL_SIM_STATE.vernierMm : prev.vernierMm,
      vernierLocked: experimentId === 'vernier' ? false : prev.vernierLocked,
      micrometerMm:
        experimentId === 'micrometer' ? INITIAL_SIM_STATE.micrometerMm : prev.micrometerMm,
      micrometerLocked: experimentId === 'micrometer' ? false : prev.micrometerLocked,
      hookeMassGrams: experimentId === 'hooke' ? 0 : prev.hookeMassGrams,
      pendulumLengthCm: experimentId === 'pendulum' ? 86 : prev.pendulumLengthCm,
      dielectricInserted: experimentId === 'dielectric' ? true : prev.dielectricInserted,
      ohmVoltageV: experimentId === 'ohm' ? INITIAL_SIM_STATE.ohmVoltageV : prev.ohmVoltageV,
      ohmMode: experimentId === 'ohm' ? INITIAL_SIM_STATE.ohmMode : prev.ohmMode,
      ohmPowerOn: experimentId === 'ohm' ? true : prev.ohmPowerOn,
    }));
    setCameraPreset('overview');
    sceneCmdRef.current?.setCameraPreset('overview');
    setPhase('playing');
  };

  // HUB SCREEN
  if (phase === 'title') {
    return (
      <TitleOverlay
        progress={progress}
        onSelectExperiment={(id) => enterExperiment(id)}
        onOpenLabVideo={(id) => enterExperiment(id, 'video')}
        onPrefetchBench={prefetch3DScene}
      />
    );
  }

  const currentMeta = EXPERIMENTS[experimentId];
  const currentExamples = BOOK_EXAMPLES[experimentId];
  const activeExampleIdx = activeExample
    ? currentExamples.findIndex((e) => e.id === activeExample.id)
    : -1;
  const nextActiveExample =
    activeExampleIdx >= 0 && currentExamples.length > 1
      ? currentExamples[(activeExampleIdx + 1) % currentExamples.length]
      : null;

  // LAB BENCH WORKSPACE — Clean Top Bar (Experiment selection on Home ONLY!) + Paired 3D & Example
  return (
    <div className="flex flex-col w-full h-full overflow-x-hidden overflow-y-hidden bg-[#070b14] text-slate-100">
      {/* CLEAN TOP BAR: Back to Home (Labs) + Active Experiment Title — Mute */}
      <header className="shrink-0 border-b border-slate-800/90 bg-[#0b1120] px-3 py-2 flex items-center justify-between gap-2 w-full min-w-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(700);
              setPhase('title');
            }}
            className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 text-xs font-bold text-slate-200 hover:border-blue-500/60 hover:text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5 text-blue-400" />
            <span>Labs</span>
          </button>

          <div className="h-4 w-px bg-slate-800 shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-xs font-bold text-cyan-400 shrink-0">
              {currentMeta.numberLabel}
            </span>
            <h1 className="text-xs sm:text-sm font-bold text-white truncate">
              {currentMeta.titleEn}
            </h1>
            <span
              dir="rtl"
              className="hidden md:inline font-ar text-xs text-slate-400 truncate"
            >
              · {currentMeta.shortTitleAr}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={EXPERIMENT_YOUTUBE_LINKS[experimentId].url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch ${EXPERIMENT_YOUTUBE_LINKS[experimentId].labelEn} on YouTube`}
            className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/12 px-2.5 text-xs font-bold text-rose-300 hover:bg-rose-600 hover:border-rose-500 hover:text-white transition-colors whitespace-nowrap"
          >
            <Youtube className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">YouTube</span>
            <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
          </a>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              const next = !muted;
              setMuted(next);
              soundEngine.muted = next;
            }}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-800 bg-[#0d1424] text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {!sidePanelOpen && (
            <button
              type="button"
              onClick={() => setSidePanelOpen(true)}
              className="h-8 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              <PanelRightOpen className="w-3.5 h-3.5" />
              <span>Guide</span>
            </button>
          )}
        </div>
      </header>

      {/* UNIFIED SCROLL ON MOBILE, SIDE-BY-SIDE SPLIT ON DESKTOP — ZERO HORIZONTAL OVERFLOW */}
      <div
        ref={workspaceScrollRef}
        className="flex-1 min-h-0 w-full flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden overflow-x-hidden lab-scroll"
      >
        {/* LEFT / TOP: DEDICATED 3D STAGE + PAIRED MOBILE RUNNING EXAMPLE + DIGITAL LCD + CONTROLS */}
        <main
          ref={mainStageScrollRef}
          className="w-full lg:flex-1 min-w-0 flex flex-col p-3 sm:p-3.5 gap-3 lg:overflow-y-auto lab-scroll shrink-0 lg:shrink"
        >
          {/* DEDICATED UNOBSTRUCTED 3D STAGE CARD */}
          <div
            className={`relative ${
              activeExample && activeTab !== 'quiz' && activeTab !== 'video'
                ? 'h-[260px] sm:h-[320px]'
                : 'h-[300px] sm:h-[360px]'
            } lg:h-auto lg:flex-1 lg:min-h-[385px] w-full rounded-2xl border bg-[#0a101d] overflow-hidden flex flex-col shadow-xl shadow-black/25 transition-all duration-300 ${
              stagePulse
                ? 'border-blue-500 ring-2 ring-blue-500/45'
                : 'border-slate-800/90'
            }`}
          >
            {/* Compact Single Stage Toolbar */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0c1324] px-2.5 py-2">
              <div className="flex items-center gap-1 rounded-lg bg-[#070b14] p-0.5 border border-slate-800/80">
                {(
                  [
                    ['overview', 'Whole'],
                    ['closeup', 'Reading'],
                    ['side', '3/4 Side'],
                  ] as [CameraPreset, string][]
                ).map(([preset, label]) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleCameraPreset(preset)}
                    className={`h-7 rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      cameraPreset === preset
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick(760);
                    setShowLabels((v) => !v);
                  }}
                  className={`h-7 inline-flex items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    showLabels
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900/90 text-slate-300 border border-slate-800 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Labels</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetCurrentStation}
                  aria-label="Reset Apparatus"
                  className="h-7 inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Pure Unobstructed 3D WebGL Canvas + Transient Optical Scan / Action Toast */}
            <div className="relative flex-1 min-h-0 w-full overflow-hidden">
              <Suspense
                fallback={
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#0a101d] text-slate-400">
                    <div className="h-7 w-7 rounded-full border-2 border-blue-500/30 border-t-blue-400 animate-spin" />
                    <span className="font-mono text-xs tracking-wide">
                      Loading 3D Apparatus...
                    </span>
                  </div>
                }
              >
                <LazyLabSceneCanvas
                  phase={phase}
                  experimentId={experimentId}
                  simState={simState}
                  cameraPreset={cameraPreset}
                  showLabels={showLabels}
                  highlightedPartNum={highlightedPartNum}
                  commandRef={sceneCmdRef}
                  onPendulumTelemetry={setPendulumLive}
                  onClearHighlightedPart={() => {
                    soundEngine.playClick(640);
                    setHighlightedPartNum(null);
                  }}
                />
              </Suspense>

              {/* Optical cyan scan sweep on Run on 3D / Live Proof */}
              {scanKey > 0 && (
                <div
                  key={scanKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-20 fx-scanline z-10"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.22) 55%, rgba(125,211,252,0.55) 95%, rgba(56,189,248,0) 100%)',
                  }}
                />
              )}

              {/* Subtle floating action feedback toast */}
              {stageToast && (
                <div
                  key={stageToast.key}
                  className={`pointer-events-none absolute bottom-3 left-1/2 z-20 fx-toast-float rounded-full border px-3.5 py-1 font-mono text-[11px] font-bold shadow-lg backdrop-blur-md whitespace-nowrap ${
                    stageToast.tone === 'emerald'
                      ? 'border-emerald-400/50 bg-emerald-950/85 text-emerald-200 shadow-emerald-950/60'
                      : 'border-cyan-400/50 bg-slate-950/85 text-cyan-200 shadow-blue-950/60'
                  }`}
                >
                  {stageToast.label}
                </div>
              )}
            </div>
          </div>

          {/* MOBILE-ONLY PAIRED RUNNING EXAMPLE — Sits immediately with the 3D stage at top of viewport when Run on 3D is clicked */}
          {activeExample && activeTab !== 'quiz' && activeTab !== 'video' && (
            <div className="lg:hidden shrink-0 w-full min-w-0">
              <ActiveExampleCard
                example={activeExample}
                nextExample={nextActiveExample}
                onApplyExample={handleApplyExample}
                onClear={() => setActiveExample(null)}
              />
            </div>
          )}

          {/* BELOW-STAGE TELEMETRY */}
          <div className="shrink-0 w-full min-w-0">
            <BenchTelemetryPanel
              experimentId={experimentId}
              simState={simState}
              hideAnswerForExam={hideAnswerForExam}
              pendulumLive={pendulumLive}
              onUpdateSim={handleUpdateSim}
              onMicrometerRatchet={handleMicrometerRatchet}
              onHookeAddMass={handleHookeAddMass}
              onHookeRecord={handleHookeRecord}
              onPendulumRelease={handlePendulumRelease}
              onPendulumToggleStopwatch={handlePendulumToggleStopwatch}
              onPendulumResetStopwatch={handlePendulumResetStopwatch}
              onPendulumRecord={handlePendulumRecord}
              onDielectricToggleInsert={handleDielectricToggleInsert}
              onDielectricRecord={handleDielectricRecord}
              onOhmRecord={handleOhmRecord}
            />
          </div>
        </main>

        {/* RIGHT / BOTTOM: INTERACTIVE BILINGUAL STUDY / EXAMPLES / PER-LAB QUIZ PANEL */}
        <StudyAndExamDrawer
          open={sidePanelOpen}
          activeTab={!hasLabVideo(experimentId) && activeTab === 'video' ? 'simulate' : activeTab}
          experimentId={experimentId}
          simState={simState}
          progress={progress}
          activeExample={activeExample}
          activeQuestionId={activeQuestionId}
          highlightedPartNum={highlightedPartNum}
          drawerScrollRef={drawerScrollRef}
          onClose={() => setSidePanelOpen(false)}
          onChangeTab={(nextTab) => {
            soundEngine.playClick(820);
            const safeTab: BenchModeTab =
              nextTab === 'video' && !hasLabVideo(experimentId) ? 'simulate' : nextTab;
            setActiveTab(safeTab);
            if (safeTab !== 'explore') {
              setHighlightedPartNum(null);
            }
            if (safeTab === 'quiz') {
              const labQuestions = getQuestionsForExperiment(experimentId);
              const targetQ =
                labQuestions.find((q) => q.id === activeQuestionId) ??
                labQuestions[0];
              if (targetQ) handleSelectQuestion(targetQ);
            }
          }}
          onApplyExample={handleApplyExample}
          onClearActiveExample={() => setActiveExample(null)}
          onHighlightPart={handleHighlightPart}
          onSelectQuestion={handleSelectQuestion}
          onApplyBenchDemo={handleApplyBenchDemo}
          onMarkQuestionPassed={handleMarkQuestionPassed}
          onSubmitExamFail={() => soundEngine.playError()}
          onClearReadings={handleClearReadings}
        />
      </div>

      {/* CELEBRATORY SPARK BURST ON QUIZ PASS / 3D MISSION VERIFY */}
      <FxBurstOverlay burstKey={fxBurst.key} variant={fxBurst.variant} />

      {/* PAUSE MODAL */}
      {phase === 'paused' && (
        <PauseModal
          onResume={() => setPhase('playing')}
          onResetStation={handleResetCurrentStation}
          onGoTitle={() => setPhase('title')}
        />
      )}
    </div>
  );
}
