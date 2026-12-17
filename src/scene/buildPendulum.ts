import * as THREE from 'three';
import { GRAVITY_STANDARD } from '../physics/calculations';
import type { LabSimState } from '../physics/types';
import type { ApparatusRig } from './buildVernier';
import { createRulerTexture } from './textures';

export interface PendulumTelemetry {
  angleDeg: number;
  elapsedS: number;
  oscCount: number;
}

export interface PendulumRig extends ApparatusRig {
  resetSwing: (angleDeg: number) => void;
  resetStopwatch: () => void;
  getTelemetry: () => PendulumTelemetry;
}

/**
 * Realistic 3D Simple Pendulum (Thread Pendulum) — Experiment 03
 * Tall lab support rod with graduated 100 cm meter scale, adjustable boss head,
 * fishing line thread, slotted brass mass bob, and exact nonlinear pendulum ODE!
 */
export function buildPendulumRig(maxAnisotropy: number): PendulumRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const rulerTex = createRulerTexture(100, maxAnisotropy, '#e2e8f0');
  disposables.push(rulerTex);

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.55,
    roughness: 0.65,
  });
  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.94,
    roughness: 0.16,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.9,
    roughness: 0.22,
  });
  const threadMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.4,
    metalness: 0.1,
  });
  const rulerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: rulerTex,
    roughness: 0.42,
    metalness: 0.08,
  });
  const arcMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.55,
  });
  const plumbMat = new THREE.LineDashedMaterial({
    color: 0x94a3b8,
    dashSize: 0.12,
    gapSize: 0.08,
    transparent: true,
    opacity: 0.5,
  });
  disposables.push(baseMat, steelMat, brassMat, threadMat, rulerMat, arcMat, plumbMat);

  // 1. Heavy Cast-Iron Stand Base (positioned behind the Left ↔ Right swing plane)
  const baseGeo = new THREE.BoxGeometry(2.8, 0.24, 1.9);
  disposables.push(baseGeo);
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.set(0, 0.12, -0.45);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. Tall Stainless Support Rod centered behind the pivot at z = -0.62
  const rodGeo = new THREE.CylinderGeometry(0.08, 0.08, 5.5, 24);
  disposables.push(rodGeo);
  const rod = new THREE.Mesh(rodGeo, steelMat);
  rod.position.set(0, 2.9, -0.62);
  rod.castShadow = true;
  group.add(rod);

  // 3. Graduated 100 cm Meter Scale beside the rod behind the swing plane (1 cm = 0.042 units)
  const CM_UNIT = 0.042;
  const pivotY = 5.25;
  const meterH = 100 * CM_UNIT;

  const meterBackGeo = new THREE.BoxGeometry(0.38, meterH + 0.1, 0.06);
  const meterFaceGeo = new THREE.PlaneGeometry(0.36, meterH);
  disposables.push(meterBackGeo, meterFaceGeo);

  const meterBack = new THREE.Mesh(meterBackGeo, baseMat);
  meterBack.position.set(-0.78, pivotY - meterH / 2, -0.62);
  group.add(meterBack);

  const meterFace = new THREE.Mesh(meterFaceGeo, rulerMat);
  meterFace.position.set(-0.78, pivotY - meterH / 2, -0.585);
  group.add(meterFace);

  // 4. Upper Boss Head + Forward-Extending Holding Pin (+Z) so swing plane is completely unobstructed Left ↔ Right!
  const bossGeo = new THREE.BoxGeometry(0.34, 0.3, 0.3);
  const pinGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.85, 16);
  const eyeletGeo = new THREE.TorusGeometry(0.075, 0.02, 12, 24);
  disposables.push(bossGeo, pinGeo, eyeletGeo);

  const upperBoss = new THREE.Mesh(bossGeo, baseMat);
  upperBoss.position.set(0, pivotY, -0.62);
  upperBoss.castShadow = true;
  group.add(upperBoss);

  const holdingPin = new THREE.Mesh(pinGeo, steelMat);
  holdingPin.rotation.x = Math.PI / 2;
  holdingPin.position.set(0, pivotY, -0.22);
  holdingPin.castShadow = true;
  group.add(holdingPin);

  const pivotX = 0.0;
  const pivotZ = 0.14;
  const eyelet = new THREE.Mesh(eyeletGeo, brassMat);
  eyelet.position.set(pivotX, pivotY, pivotZ);
  group.add(eyelet);

  // Second lower Boss Head on the vertical rod (tracks thread length visually)
  const lowerBoss = new THREE.Mesh(bossGeo, baseMat);
  lowerBoss.position.set(0, 2.2, -0.62);
  lowerBoss.castShadow = true;
  group.add(lowerBoss);

  // Vertical dashed equilibrium plumb line
  const plumbGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(pivotX, pivotY, pivotZ - 0.02),
    new THREE.Vector3(pivotX, pivotY - 4.4, pivotZ - 0.02),
  ]);
  disposables.push(plumbGeo);
  const plumbLine = new THREE.Line(plumbGeo, plumbMat);
  plumbLine.computeLineDistances();
  group.add(plumbLine);

  // Left ↔ Right swing reference arc in XY plane (updated with length L)
  const arcPoints: THREE.Vector3[] = [];
  for (let i = -28; i <= 28; i++) {
    const rad = THREE.MathUtils.degToRad(i);
    arcPoints.push(new THREE.Vector3(Math.sin(rad), -Math.cos(rad), 0));
  }
  const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
  disposables.push(arcGeo);
  const swingArc = new THREE.Line(arcGeo, arcMat);
  swingArc.position.set(pivotX, pivotY, pivotZ - 0.02);
  group.add(swingArc);

  // 5. Pivoted Pendulum Arm Group (rotates around Z by theta -> pure Left ↔ Right screen motion!)
  const pivotGroup = new THREE.Group();
  pivotGroup.position.set(pivotX, pivotY, pivotZ);
  group.add(pivotGroup);

  // Fishing line thread (unit height Cylinder scaled to L)
  const threadGeo = new THREE.CylinderGeometry(0.014, 0.014, 1, 8);
  threadGeo.translate(0, -0.5, 0);
  disposables.push(threadGeo);
  const threadMesh = new THREE.Mesh(threadGeo, threadMat);
  pivotGroup.add(threadMesh);

  // Pendulum Bob Assembly (Brass Weight Plate + Stackable Slotted Masses for 40g / 80g / 120g)
  const bobGroup = new THREE.Group();
  pivotGroup.add(bobGroup);

  const bobHookGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.28, 12);
  const bobSphereGeo = new THREE.SphereGeometry(0.22, 28, 22);
  const bobPlateGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.08, 28);
  disposables.push(bobHookGeo, bobSphereGeo, bobPlateGeo);

  const bobHook = new THREE.Mesh(bobHookGeo, steelMat);
  bobHook.position.y = 0.24;
  bobGroup.add(bobHook);

  const bobCore = new THREE.Mesh(bobSphereGeo, brassMat);
  bobCore.castShadow = true;
  bobGroup.add(bobCore);

  // Additional mass rings stacked visibly when mass is 80 g or 120 g!
  const extraMass1 = new THREE.Mesh(bobPlateGeo, steelMat);
  extraMass1.position.y = 0.06;
  extraMass1.castShadow = true;
  bobGroup.add(extraMass1);

  const extraMass2 = new THREE.Mesh(bobPlateGeo, brassMat);
  extraMass2.position.y = 0.15;
  extraMass2.castShadow = true;
  bobGroup.add(extraMass2);

  // Nonlinear pendulum physics state (starts at 22° for vivid Left ↔ Right swing!)
  let theta = THREE.MathUtils.degToRad(22);
  let omega = 0;
  let elapsedS = 0;
  let oscCount = 0;
  let prevTheta = theta;
  let currentLengthCm = 86;

  return {
    group,
    resetSwing(angleDeg: number) {
      theta = THREE.MathUtils.degToRad(angleDeg);
      omega = 0;
      prevTheta = theta;
    },
    resetStopwatch() {
      elapsedS = 0;
      oscCount = 0;
    },
    getTelemetry(): PendulumTelemetry {
      return {
        angleDeg: THREE.MathUtils.radToDeg(theta),
        elapsedS,
        oscCount,
      };
    },
    update(state, dt) {
      currentLengthCm = THREE.MathUtils.damp(currentLengthCm, state.pendulumLengthCm, 10, dt);
      const lengthM = Math.max(0.25, currentLengthCm / 100);
      const lengthUnits = currentLengthCm * CM_UNIT;

      // Update geometry length & lower boss head height
      threadMesh.scale.set(1, lengthUnits, 1);
      bobGroup.position.set(0, -lengthUnits, 0);
      swingArc.scale.set(lengthUnits, lengthUnits, 1);
      lowerBoss.position.y = Math.max(0.65, pivotY - lengthUnits);

      // Visualize mass change (40g = base brass bob, 80g = +1 disc, 120g = +2 discs)
      extraMass1.visible = state.pendulumMassGrams >= 80;
      extraMass2.visible = state.pendulumMassGrams >= 120;

      if (state.pendulumRunning) {
        // Sub-stepped RK2/Symplectic Euler for energy-conserving accurate period!
        const steps = 6;
        const subDt = Math.min(dt, 0.04) / steps;
        for (let i = 0; i < steps; i++) {
          const alpha = -(GRAVITY_STANDARD / lengthM) * Math.sin(theta);
          omega += alpha * subDt;
          theta += omega * subDt;

          // Detect positive-going crossing through equilibrium (counts 1 full oscillation per cycle!)
          if (state.pendulumStopwatchRunning && prevTheta < 0 && theta >= 0 && omega > 0) {
            oscCount += 1;
          }
          prevTheta = theta;
        }
        if (state.pendulumStopwatchRunning) {
          elapsedS += Math.min(dt, 0.04);
        }
      } else {
        // Hold at chosen release angle smoothly
        const targetRad = THREE.MathUtils.degToRad(state.pendulumAngleDeg);
        theta = THREE.MathUtils.damp(theta, targetRad, 10, dt);
        omega = 0;
        prevTheta = theta;
      }

      pivotGroup.rotation.z = theta;
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}
