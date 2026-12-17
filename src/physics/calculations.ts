import type {
  HookeReading,
  OhmCircuitMode,
  OhmReading,
  PendulumReading,
} from './types';

export const GRAVITY_STANDARD = 9.81; // m/s^2 (manual note: 9.81 m/s^2, printed typo says g/cm^2)
export const GRAVITY_HOOKE = 9.8; // m/s^2 (used in manual Table 1: 20g -> 0.196 N)
export const EPSILON_0 = 8.854187817e-12; // F/m

export interface VernierBreakdown {
  mainScaleMm: number;
  vernierDivision: number; // 0..19 for 0.05mm LC, or fractional for 0.02mm manual examples
  vernierFractionMm: number;
  totalMm: number;
  totalCm: number;
  leastCountMm: number;
}

/**
 * Decomposes a millimeter measurement into Vernier Caliper Main Scale (integer mm)
 * and Vernier coincidence reading (supports standard 0.05 mm 1/20 caliper and 0.02 mm figures).
 */
export function calculateVernierReading(
  rawMm: number,
  leastCountMm = 0.05
): VernierBreakdown {
  const clamped = Math.max(0, Math.min(160, rawMm));
  const rounded = Math.round(clamped * 100) / 100;
  const mainScaleMm = Math.floor(rounded + 1e-6);
  const vernierFractionMm = Math.max(0, Math.round((rounded - mainScaleMm) * 100) / 100);
  const vernierDivision = Math.round(vernierFractionMm / leastCountMm);
  return {
    mainScaleMm,
    vernierDivision,
    vernierFractionMm,
    totalMm: rounded,
    totalCm: Math.round((rounded / 10) * 1000) / 1000,
    leastCountMm,
  };
}

export interface CylinderMetrics {
  diameterMm: number;
  heightMm: number;
  radiusMm: number;
  circumferenceMm: number;
  lateralAreaMm2: number;
  totalAreaMm2: number;
  volumeMm3: number;
  volumeCm3: number;
}

export function calculateCylinderMetrics(
  diameterMm: number,
  heightMm: number
): CylinderMetrics {
  const radiusMm = diameterMm / 2;
  const circumferenceMm = 2 * Math.PI * radiusMm;
  const lateralAreaMm2 = circumferenceMm * heightMm;
  const baseAreaMm2 = Math.PI * radiusMm * radiusMm;
  const totalAreaMm2 = lateralAreaMm2 + 2 * baseAreaMm2;
  const volumeMm3 = baseAreaMm2 * heightMm;
  return {
    diameterMm,
    heightMm,
    radiusMm,
    circumferenceMm,
    lateralAreaMm2,
    totalAreaMm2,
    volumeMm3,
    volumeCm3: volumeMm3 / 1000,
  };
}

export interface CuboidMetrics {
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  surfaceAreaMm2: number;
  volumeMm3: number;
  volumeCm3: number;
}

export function calculateCuboidMetrics(
  lengthMm: number,
  widthMm: number,
  heightMm: number
): CuboidMetrics {
  const surfaceAreaMm2 =
    2 * (lengthMm * widthMm + lengthMm * heightMm + widthMm * heightMm);
  const volumeMm3 = lengthMm * widthMm * heightMm;
  return {
    lengthMm,
    widthMm,
    heightMm,
    surfaceAreaMm2,
    volumeMm3,
    volumeCm3: volumeMm3 / 1000,
  };
}

export interface MicrometerBreakdown {
  sleeveWholeMm: number;
  hasHalfMm: boolean;
  sleeveReadingMm: number;
  thimbleDivision: number; // 0..49 (each = 0.01 mm)
  totalMm: number;
  revolutions: number; // 2 full revolutions = 1.00 mm (pitch = 0.50 mm)
}

/**
 * Decomposes a 0..25 mm reading for a 0.50 mm pitch, 50-division micrometer screw gauge.
 * Matches manual Figure 04: 7.38 mm (7.0 + 0.38), 7.72 mm (7.5 + 0.22), 3.09 mm, 0.29 mm.
 */
export function calculateMicrometerReading(rawMm: number): MicrometerBreakdown {
  const clamped = Math.max(0, Math.min(25, rawMm));
  const totalHundredths = Math.round(clamped * 100);
  const totalMm = totalHundredths / 100;
  const halfSteps = Math.floor(totalHundredths / 50);
  const sleeveWholeMm = Math.floor(halfSteps / 2);
  const hasHalfMm = halfSteps % 2 === 1;
  const sleeveReadingMm = sleeveWholeMm + (hasHalfMm ? 0.5 : 0);
  const thimbleDivision = totalHundredths % 50;
  const revolutions = totalMm / 0.5;
  return {
    sleeveWholeMm,
    hasHalfMm,
    sleeveReadingMm,
    thimbleDivision,
    totalMm,
    revolutions,
  };
}

/**
 * Calculates equilibrium reading for Hooke's Law: F_W = m*g = k * deltaX
 */
export function calculateHookePoint(
  massGrams: number,
  x0Cm: number,
  kNPerM: number,
  g = GRAVITY_HOOKE
): HookeReading {
  const massKg = massGrams / 1000;
  const forceN = Math.round(massKg * g * 1000) / 1000;
  const deltaXMeters = kNPerM > 0 ? forceN / kNPerM : 0;
  const deltaXCm = Math.round(deltaXMeters * 100 * 100) / 100;
  const positionCm = Math.round((x0Cm + deltaXCm) * 100) / 100;
  return {
    massGrams,
    forceN,
    positionCm,
    deltaXCm,
    deltaXMeters: Math.round(deltaXMeters * 10000) / 10000,
  };
}

export interface HookeFitResult {
  kNPerM: number;
  rSquared: number;
  sampleCount: number;
}

/**
 * Fits slope k = sum(F * dx) / sum(dx^2) through origin for F_W vs deltaX (m),
 * matching standard physics lab graph slope determination.
 */
export function fitHookeSpringConstant(readings: HookeReading[]): HookeFitResult {
  const valid = readings.filter((r) => r.deltaXMeters > 0 && r.forceN > 0);
  if (valid.length === 0) {
    return { kNPerM: 0, rSquared: 0, sampleCount: 0 };
  }
  let sumXY = 0;
  let sumXX = 0;
  for (const r of valid) {
    sumXY += r.deltaXMeters * r.forceN;
    sumXX += r.deltaXMeters * r.deltaXMeters;
  }
  const kNPerM = sumXX > 0 ? sumXY / sumXX : 0;

  const meanY = valid.reduce((acc, r) => acc + r.forceN, 0) / valid.length;
  let ssRes = 0;
  let ssTot = 0;
  for (const r of valid) {
    const pred = kNPerM * r.deltaXMeters;
    ssRes += (r.forceN - pred) ** 2;
    ssTot += (r.forceN - meanY) ** 2;
  }
  const rSquared = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;
  return {
    kNPerM: Math.round(kNPerM * 100) / 100,
    rSquared: Math.round(rSquared * 10000) / 10000,
    sampleCount: valid.length,
  };
}

export interface PendulumMetrics {
  lengthCm: number;
  lengthM: number;
  omegaRadS: number;
  frequencyHz: number;
  periodS: number;
  tenOscillationsS: number;
  tSquaredS2: number;
}

/**
 * Exact small-angle simple pendulum relations from Experiment 03:
 * omega = sqrt(g / l), f = omega / (2*pi), T = 1/f = 2*pi*sqrt(l / g)
 */
export function calculatePendulumPeriod(
  lengthCm: number,
  g = GRAVITY_STANDARD
): PendulumMetrics {
  const lengthM = Math.max(0.05, lengthCm / 100);
  const omegaRadS = Math.sqrt(g / lengthM);
  const frequencyHz = omegaRadS / (2 * Math.PI);
  const periodS = 1 / frequencyHz;
  return {
    lengthCm,
    lengthM,
    omegaRadS: Math.round(omegaRadS * 1000) / 1000,
    frequencyHz: Math.round(frequencyHz * 1000) / 1000,
    periodS: Math.round(periodS * 1000) / 1000,
    tenOscillationsS: Math.round(periodS * 10 * 100) / 100,
    tSquaredS2: Math.round(periodS * periodS * 1000) / 1000,
  };
}

export interface GravityFitResult {
  slopeS2PerM: number;
  gMPerS2: number;
  sampleCount: number;
}

/**
 * Fits T^2 vs L (meters) through origin: T^2 = (4*pi^2 / g) * L => g = 4*pi^2 / slope
 */
export function estimateGravityFromPendulum(
  readings: PendulumReading[]
): GravityFitResult {
  const valid = readings.filter((r) => r.lengthCm > 0 && r.tSquaredS2 > 0);
  if (valid.length === 0) {
    return { slopeS2PerM: 0, gMPerS2: 0, sampleCount: 0 };
  }
  let sumXY = 0;
  let sumXX = 0;
  for (const r of valid) {
    const lM = r.lengthCm / 100;
    sumXY += lM * r.tSquaredS2;
    sumXX += lM * lM;
  }
  const slope = sumXX > 0 ? sumXY / sumXX : 0;
  const gMPerS2 = slope > 0 ? (4 * Math.PI * Math.PI) / slope : 0;
  return {
    slopeS2PerM: Math.round(slope * 1000) / 1000,
    gMPerS2: Math.round(gMPerS2 * 100) / 100,
    sampleCount: valid.length,
  };
}

export interface CapacitorMetrics {
  diameterMm: number;
  radiusM: number;
  areaM2: number;
  separationMm: number;
  separationM: number;
  effectiveK: number;
  c0Farads: number;
  cFarads: number;
  c0NanoF: number;
  cNanoF: number;
  cPicoF: number;
  computedK: number;
}

/**
 * Parallel-Plate Capacitor from Experiment 04:
 * A = pi * (D/2)^2, C0 = eps0 * A / d, C = k * eps0 * A / d, k = (C * d) / (eps0 * A)
 */
export function calculateCapacitorMetrics(
  diameterMm: number,
  separationMm: number,
  dielectricK: number,
  inserted = true
): CapacitorMetrics {
  const radiusM = (diameterMm / 1000) / 2;
  const areaM2 = Math.PI * radiusM * radiusM;
  const separationM = Math.max(0.0002, separationMm / 1000);
  const effectiveK = inserted ? Math.max(1, dielectricK) : 1;
  const c0Farads = (EPSILON_0 * areaM2) / separationM;
  const cFarads = effectiveK * c0Farads;
  const computedK = (cFarads * separationM) / (EPSILON_0 * areaM2);
  return {
    diameterMm,
    radiusM,
    areaM2,
    separationMm,
    separationM,
    effectiveK,
    c0Farads,
    cFarads,
    c0NanoF: c0Farads * 1e9,
    cNanoF: cFarads * 1e9,
    cPicoF: cFarads * 1e12,
    computedK: Math.round(computedK * 100) / 100,
  };
}

export interface OhmCircuitMetrics {
  mode: OhmCircuitMode;
  powerOn: boolean;
  voltageV: number;
  r1Ohm: number;
  r2Ohm: number;
  rEqOhm: number;
  totalCurrentMa: number;
  v1: number;
  v2: number;
  i1Ma: number;
  i2Ma: number;
  powerMw: number;
}

/**
 * Computes exact Ohm's Law and Series/Parallel resistor network telemetry:
 * - single:   R_eq = R1, I = V / R1
 * - series:   R_eq = R1 + R2, I1 = I2 = I, V1 = I*R1, V2 = I*R2
 * - parallel: 1/R_eq = 1/R1 + 1/R2, V1 = V2 = V, I1 = V/R1, I2 = V/R2
 */
export function calculateOhmCircuit(
  voltageV: number,
  r1Ohm: number,
  r2Ohm: number,
  mode: OhmCircuitMode,
  powerOn = true
): OhmCircuitMetrics {
  const safeR1 = Math.max(1, r1Ohm);
  const safeR2 = Math.max(1, r2Ohm);
  const safeV = powerOn ? Math.max(0, Math.min(12, voltageV)) : 0;

  let rEq = safeR1;
  if (mode === 'series') {
    rEq = safeR1 + safeR2;
  } else if (mode === 'parallel') {
    rEq = (safeR1 * safeR2) / (safeR1 + safeR2);
  }

  const totalCurrentA = safeV > 0 ? safeV / rEq : 0;
  const totalCurrentMa = totalCurrentA * 1000;

  let v1 = 0;
  let v2 = 0;
  let i1Ma = 0;
  let i2Ma = 0;

  if (safeV > 0) {
    if (mode === 'single') {
      v1 = safeV;
      v2 = 0;
      i1Ma = totalCurrentMa;
      i2Ma = 0;
    } else if (mode === 'series') {
      i1Ma = totalCurrentMa;
      i2Ma = totalCurrentMa;
      v1 = totalCurrentA * safeR1;
      v2 = totalCurrentA * safeR2;
    } else {
      v1 = safeV;
      v2 = safeV;
      i1Ma = (safeV / safeR1) * 1000;
      i2Ma = (safeV / safeR2) * 1000;
    }
  }

  const powerMw = safeV * totalCurrentMa;

  return {
    mode,
    powerOn,
    voltageV: Math.round(safeV * 100) / 100,
    r1Ohm: safeR1,
    r2Ohm: safeR2,
    rEqOhm: Math.round(rEq * 100) / 100,
    totalCurrentMa: Math.round(totalCurrentMa * 100) / 100,
    v1: Math.round(v1 * 100) / 100,
    v2: Math.round(v2 * 100) / 100,
    i1Ma: Math.round(i1Ma * 100) / 100,
    i2Ma: Math.round(i2Ma * 100) / 100,
    powerMw: Math.round(powerMw * 10) / 10,
  };
}

export interface OhmFitResult {
  resistanceOhm: number;
  rSquared: number;
  sampleCount: number;
}

/**
 * Fits slope R_eq = sum(I * V) / sum(I^2) through origin where I is in Amperes (mA / 1000).
 */
export function fitOhmResistance(readings: OhmReading[]): OhmFitResult {
  const valid = readings.filter((r) => r.currentMa > 0 && r.voltageV > 0);
  if (valid.length === 0) {
    return { resistanceOhm: 0, rSquared: 0, sampleCount: 0 };
  }
  let sumXY = 0;
  let sumXX = 0;
  for (const r of valid) {
    const iAmps = r.currentMa / 1000;
    sumXY += iAmps * r.voltageV;
    sumXX += iAmps * iAmps;
  }
  const resistanceOhm = sumXX > 0 ? sumXY / sumXX : 0;

  const meanY = valid.reduce((acc, r) => acc + r.voltageV, 0) / valid.length;
  let ssRes = 0;
  let ssTot = 0;
  for (const r of valid) {
    const pred = resistanceOhm * (r.currentMa / 1000);
    ssRes += (r.voltageV - pred) ** 2;
    ssTot += (r.voltageV - meanY) ** 2;
  }
  const rSquared = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;
  return {
    resistanceOhm: Math.round(resistanceOhm * 100) / 100,
    rSquared: Math.round(rSquared * 10000) / 10000,
    sampleCount: valid.length,
  };
}

export interface ExamEvaluation {
  passed: boolean;
  errorPercent: number;
  stars: number; // 0..3
  xpEarned: number;
}

export function evaluateExamAnswer(
  userValue: number,
  expectedValue: number,
  tolerancePercent = 3
): ExamEvaluation {
  if (!Number.isFinite(userValue) || !Number.isFinite(expectedValue)) {
    return { passed: false, errorPercent: 100, stars: 0, xpEarned: 0 };
  }
  const denom = Math.max(Math.abs(expectedValue), 0.05);
  const errorPercent = (Math.abs(userValue - expectedValue) / denom) * 100;
  const roundedErr = Math.round(errorPercent * 100) / 100;
  if (errorPercent <= tolerancePercent * 0.35) {
    return { passed: true, errorPercent: roundedErr, stars: 3, xpEarned: 150 };
  }
  if (errorPercent <= tolerancePercent * 0.7) {
    return { passed: true, errorPercent: roundedErr, stars: 2, xpEarned: 110 };
  }
  if (errorPercent <= tolerancePercent) {
    return { passed: true, errorPercent: roundedErr, stars: 1, xpEarned: 80 };
  }
  return { passed: false, errorPercent: roundedErr, stars: 0, xpEarned: 0 };
}
