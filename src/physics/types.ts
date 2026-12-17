export type ExperimentId =
  | 'vernier'
  | 'micrometer'
  | 'hooke'
  | 'pendulum'
  | 'dielectric'
  | 'ohm';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type StationMode = 'sandbox' | 'examples' | 'exam';

export type CameraPreset = 'overview' | 'closeup' | 'side';

export type VernierWorkpiece = 'none' | 'cylinder_d' | 'cylinder_h' | 'cuboid_l' | 'ring';

export type MicrometerSample = 'none' | 'wire' | 'plate' | 'ball';

export type OhmCircuitMode = 'single' | 'series' | 'parallel';

export interface DielectricMaterialSpec {
  id: string;
  nameAr: string;
  nameEn: string;
  k: number;
  thicknessMm: number;
  colorHex: string;
  opacity: number;
  roughness: number;
}

export interface HookeSpringSpec {
  id: string;
  nameAr: string;
  nameEn: string;
  kNPerM: number;
  x0Cm: number;
  wireColorHex: string;
}

export interface HookeReading {
  massGrams: number;
  forceN: number;
  positionCm: number;
  deltaXCm: number;
  deltaXMeters: number;
}

export interface PendulumReading {
  lengthCm: number;
  massGrams: number;
  tenOscS: number;
  periodS: number;
  tSquaredS2: number;
}

export interface DielectricReading {
  materialNameAr: string;
  diameterMm: number;
  separationMm: number;
  capacitanceNf: number;
  computedK: number;
}

export interface OhmReading {
  mode: OhmCircuitMode;
  voltageV: number;
  currentMa: number;
  resistanceOhm: number;
}

export interface LabSimState {
  // Exp 1A: Vernier Caliper
  vernierMm: number; // 0 .. 120 mm
  vernierWorkpiece: VernierWorkpiece;
  vernierLocked: boolean;

  // Exp 1B: Micrometer Screw Gauge
  micrometerMm: number; // 0 .. 25 mm
  micrometerSample: MicrometerSample;
  micrometerLocked: boolean;

  // Exp 2: Hooke's Law
  hookeSpringId: string;
  hookeMassGrams: number; // 0 .. 160 g
  hookeReadings: HookeReading[];

  // Exp 3: Simple Pendulum
  pendulumLengthCm: number; // 40 .. 100 cm
  pendulumMassGrams: number; // 40, 80, 120 g
  pendulumAngleDeg: number; // initial release angle 5..25 deg
  pendulumRunning: boolean;
  pendulumStopwatchRunning: boolean;
  pendulumElapsedS: number;
  pendulumOscCount: number;
  pendulumReadings: PendulumReading[];

  // Exp 4: Dielectric Constant
  dielectricMaterialId: string;
  dielectricInserted: boolean;
  capacitorDiameterMm: number; // 150 .. 240 mm
  capacitorSeparationMm: number; // 1.5 .. 8.0 mm
  showElectricField: boolean;
  dielectricReadings: DielectricReading[];

  // Exp 5: Ohm's Law & Series/Parallel Resistors (Blue Plug-in Board)
  ohmVoltageV: number; // 0 .. 12 V
  ohmR1Ohm: number; // e.g. 100, 150, 220
  ohmR2Ohm: number; // e.g. 200, 330, 470
  ohmMode: OhmCircuitMode;
  ohmPowerOn: boolean;
  ohmReadings: OhmReading[];
}

export interface BookExample {
  id: string;
  titleAr: string;
  badgeEn: string;
  descriptionAr: string;
  formulaSteps: string[];
  finalResult: string;
  applyState: Partial<LabSimState>;
  preferredCamera?: CameraPreset;
}

export interface ExamChallenge {
  id: string;
  experimentId: ExperimentId;
  promptAr: string;
  hintAr: string;
  unit: string;
  expectedValue: number;
  tolerancePercent: number;
  applyState: Partial<LabSimState>;
  solutionSteps: string[];
  preferredCamera?: CameraPreset;
}

export type QuestionKind = 'numeric' | 'mcq' | 'interact';

export type QuestionCategory = 'reading' | 'calculation' | 'concept' | 'viva' | 'hands_on';

export interface McqOption {
  id: string;
  textEn: string;
  textAr: string;
}

export interface InteractiveCheckRule {
  field: keyof LabSimState;
  labelEn: string;
  labelAr: string;
  /** Exact equality check for string/boolean fields */
  expectedEquals?: string | boolean;
  /** Numeric target with tolerance */
  expectedNumber?: number;
  tolerance?: number;
  /** Minimum numeric value */
  minNumber?: number;
}

export interface LabQuestion {
  id: string;
  experimentId: ExperimentId;
  kind: QuestionKind;
  category: QuestionCategory;
  difficulty: 'core' | 'exam' | 'challenge';
  titleEn: string;
  promptEn: string;
  promptAr: string;
  hintEn: string;
  hintAr: string;
  /** Initial 3D bench state applied when the question opens */
  applyState: Partial<LabSimState>;
  preferredCamera?: CameraPreset;
  /** For numeric questions */
  unit?: string;
  expectedValue?: number;
  tolerancePercent?: number;
  /** Optional known trap tag for tailored diagnostic coaching */
  trapKind?:
    | 'vernier_radius'
    | 'vernier_cm_mm'
    | 'vernier_volume'
    | 'micro_half_mm'
    | 'hooke_units'
    | 'hooke_raw_x'
    | 'pendulum_ten_osc'
    | 'pendulum_t_squared'
    | 'dielectric_units'
    | 'ohm_ma_to_a'
    | 'ohm_series_parallel';
  /** For MCQ / Viva / Predict questions */
  options?: McqOption[];
  correctOptionId?: string;
  /** Optional 3D state that animates the live physical PROOF after answering an MCQ */
  proofState?: Partial<LabSimState>;
  proofCamera?: CameraPreset;
  proofLabelEn?: string;
  proofLabelAr?: string;
  /** For hands-on 3D setup missions */
  interactRules?: InteractiveCheckRule[];
  /** Bilingual step-by-step reasoning & deep physics takeaway */
  solutionStepsEn: string[];
  solutionStepsAr: string[];
  deepTakeawayEn: string;
  deepTakeawayAr: string;
}

export interface DeepIntuitionCard {
  id: string;
  experimentId: ExperimentId;
  questionEn: string;
  questionAr: string;
  shortAnswerEn: string;
  shortAnswerAr: string;
  whyEn: string;
  whyAr: string;
  demoLabelEn: string;
  demoState: Partial<LabSimState>;
  demoCamera?: CameraPreset;
}

export interface StationProgress {
  completedExamples: string[];
  examBestStars: number; // 0..3
  examPassedIds: string[];
}

export interface PlayerProgress {
  xp: number;
  stations: Record<ExperimentId, StationProgress>;
}

