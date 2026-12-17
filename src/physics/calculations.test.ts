import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateVernierReading,
  calculateCylinderMetrics,
  calculateCuboidMetrics,
  calculateMicrometerReading,
  calculateHookePoint,
  fitHookeSpringConstant,
  calculatePendulumPeriod,
  estimateGravityFromPendulum,
  calculateCapacitorMetrics,
  calculateOhmCircuit,
  fitOhmResistance,
  evaluateExamAnswer,
  EPSILON_0,
} from './calculations';

test('Vernier Caliper decomposes manual Figure 01 & 02 examples accurately', () => {
  const fig1 = calculateVernierReading(24.7, 0.05);
  assert.equal(fig1.mainScaleMm, 24);
  assert.equal(fig1.vernierFractionMm, 0.7);
  assert.equal(fig1.vernierDivision, 14);
  assert.equal(fig1.totalCm, 2.47);

  const ex1 = calculateVernierReading(37.46, 0.02);
  assert.equal(ex1.mainScaleMm, 37);
  assert.equal(ex1.vernierFractionMm, 0.46);
  assert.equal(ex1.vernierDivision, 23);

  const ex2 = calculateVernierReading(40.0, 0.05);
  assert.equal(ex2.mainScaleMm, 40);
  assert.equal(ex2.vernierDivision, 0);

  const ex3 = calculateVernierReading(34.6, 0.05);
  assert.equal(ex3.mainScaleMm, 34);
  assert.equal(ex3.vernierDivision, 12);

  const ex4 = calculateVernierReading(8.1, 0.05);
  assert.equal(ex4.mainScaleMm, 8);
  assert.equal(ex4.vernierDivision, 2);
});

test('Cylinder and Cuboid area/volume match physics geometry for manual results sheet', () => {
  // Manual sheet cylinder: h = 55.90 mm, D = 30.10 mm
  const cyl = calculateCylinderMetrics(30.1, 55.9);
  assert.equal(cyl.radiusMm, 15.05);
  assert.ok(Math.abs(cyl.circumferenceMm - 2 * Math.PI * 15.05) < 1e-6);
  assert.ok(Math.abs(cyl.lateralAreaMm2 - cyl.circumferenceMm * 55.9) < 1e-6);
  assert.ok(Math.abs(cyl.volumeCm3 - (Math.PI * 15.05 * 15.05 * 55.9) / 1000) < 1e-6);

  const cub = calculateCuboidMetrics(40, 25, 15);
  assert.equal(cub.surfaceAreaMm2, 2 * (40 * 25 + 40 * 15 + 25 * 15));
  assert.equal(cub.volumeCm3, 15);
});

test('Micrometer Screw Gauge matches all four Figure 04 manual readings including 0.5mm half-marks', () => {
  const r1 = calculateMicrometerReading(7.38);
  assert.equal(r1.sleeveWholeMm, 7);
  assert.equal(r1.hasHalfMm, false);
  assert.equal(r1.thimbleDivision, 38);

  const r2 = calculateMicrometerReading(7.72);
  assert.equal(r2.sleeveWholeMm, 7);
  assert.equal(r2.hasHalfMm, true);
  assert.equal(r2.sleeveReadingMm, 7.5);
  assert.equal(r2.thimbleDivision, 22);

  const r3 = calculateMicrometerReading(3.09);
  assert.equal(r3.sleeveWholeMm, 3);
  assert.equal(r3.hasHalfMm, false);
  assert.equal(r3.thimbleDivision, 9);

  const r4 = calculateMicrometerReading(0.29);
  assert.equal(r4.sleeveWholeMm, 0);
  assert.equal(r4.hasHalfMm, false);
  assert.equal(r4.thimbleDivision, 29);
});

test('Hooke Law computes F_W = m*g and fits spring constant k from Table 1 data', () => {
  const p1 = calculateHookePoint(20, 9.0, 15.68);
  assert.equal(p1.forceN, 0.196);
  assert.ok(Math.abs(p1.deltaXCm - 1.25) < 0.02);

  // Actual Table 1 measurements from manual
  const table1 = [
    { massGrams: 20, forceN: 0.196, positionCm: 9.4, deltaXCm: 0.4, deltaXMeters: 0.004 },
    { massGrams: 40, forceN: 0.392, positionCm: 10.5, deltaXCm: 1.5, deltaXMeters: 0.015 },
    { massGrams: 60, forceN: 0.588, positionCm: 12.0, deltaXCm: 3.0, deltaXMeters: 0.03 },
    { massGrams: 80, forceN: 0.784, positionCm: 13.1, deltaXCm: 4.1, deltaXMeters: 0.041 },
    { massGrams: 100, forceN: 0.98, positionCm: 14.8, deltaXCm: 5.8, deltaXMeters: 0.058 },
    { massGrams: 120, forceN: 1.176, positionCm: 16.4, deltaXCm: 7.4, deltaXMeters: 0.074 },
    { massGrams: 140, forceN: 1.372, positionCm: 17.5, deltaXCm: 8.5, deltaXMeters: 0.085 },
    { massGrams: 160, forceN: 1.568, positionCm: 19.0, deltaXCm: 10.0, deltaXMeters: 0.1 },
  ];
  const fit = fitHookeSpringConstant(table1);
  assert.ok(fit.kNPerM > 15 && fit.kNPerM < 17, `Expected k ~ 16 N/m, got ${fit.kNPerM}`);
  assert.ok(fit.rSquared > 0.95);
});

test('Simple Pendulum calculates T = 2*pi*sqrt(L/g) and recovers g from T^2 vs L', () => {
  // Manual Step 5: L = 86 cm
  const m86 = calculatePendulumPeriod(86);
  const expectedT = 2 * Math.PI * Math.sqrt(0.86 / 9.81);
  assert.ok(Math.abs(m86.periodS - expectedT) < 0.002);
  assert.ok(Math.abs(m86.tenOscillationsS - expectedT * 10) < 0.02);

  const samples = [50, 70, 86, 100].map((lengthCm) => {
    const p = calculatePendulumPeriod(lengthCm);
    return {
      lengthCm,
      massGrams: 40,
      tenOscS: p.tenOscillationsS,
      periodS: p.periodS,
      tSquaredS2: p.tSquaredS2,
    };
  });
  const fit = estimateGravityFromPendulum(samples);
  assert.ok(Math.abs(fit.gMPerS2 - 9.81) < 0.05, `Expected g ~ 9.81, got ${fit.gMPerS2}`);
});

test('Parallel-Plate Capacitor & Dielectric Constant satisfy k = C*d / (eps0 * A) = C / C0', () => {
  const air = calculateCapacitorMetrics(200, 2.0, 6.0, false);
  const glass = calculateCapacitorMetrics(200, 2.0, 6.0, true);
  assert.equal(air.computedK, 1);
  assert.equal(glass.computedK, 6);
  assert.ok(Math.abs(glass.cFarads / air.cFarads - 6.0) < 1e-9);
  const manualCheck = (glass.cFarads * 0.002) / (EPSILON_0 * Math.PI * 0.1 * 0.1);
  assert.ok(Math.abs(manualCheck - 6.0) < 1e-6);
});

test('Ohm Law & Series/Parallel resistor board computes exact R_eq, current, and V-I slope', () => {
  const single = calculateOhmCircuit(6, 100, 200, 'single', true);
  assert.equal(single.rEqOhm, 100);
  assert.equal(single.totalCurrentMa, 60);

  const series = calculateOhmCircuit(6, 100, 200, 'series', true);
  assert.equal(series.rEqOhm, 300);
  assert.equal(series.totalCurrentMa, 20);
  assert.equal(series.v1, 2);
  assert.equal(series.v2, 4);

  const parallel = calculateOhmCircuit(6, 100, 200, 'parallel', true);
  assert.ok(Math.abs(parallel.rEqOhm - 66.67) < 0.02);
  assert.equal(parallel.totalCurrentMa, 90);
  assert.equal(parallel.i1Ma, 60);
  assert.equal(parallel.i2Ma, 30);

  const off = calculateOhmCircuit(6, 100, 200, 'parallel', false);
  assert.equal(off.totalCurrentMa, 0);
  assert.equal(off.voltageV, 0);

  const fit = fitOhmResistance([
    { mode: 'parallel', voltageV: 2, currentMa: 30, resistanceOhm: 66.67 },
    { mode: 'parallel', voltageV: 4, currentMa: 60, resistanceOhm: 66.67 },
    { mode: 'parallel', voltageV: 6, currentMa: 90, resistanceOhm: 66.67 },
  ]);
  assert.ok(Math.abs(fit.resistanceOhm - 66.67) < 0.05);
});

test('Exam grading awards 3/2/1/0 stars based on accuracy tolerance', () => {
  assert.equal(evaluateExamAnswer(7.72, 7.72, 3).stars, 3);
  assert.equal(evaluateExamAnswer(7.85, 7.72, 3).stars, 2);
  assert.equal(evaluateExamAnswer(7.92, 7.72, 3).stars, 1);
  assert.equal(evaluateExamAnswer(8.5, 7.72, 3).passed, false);
});
