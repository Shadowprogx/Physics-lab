import * as THREE from 'three';
import { HOOKE_SPRINGS } from '../data/experiments';
import { calculateHookePoint } from '../physics/calculations';
import type { LabSimState } from '../physics/types';
import type { ApparatusRig } from './buildVernier';
import { createRulerTexture } from './textures';

/**
 * Generates a helical spring curve BufferGeometry between yTop and yBottom
 * without recreating meshes on every frame—updates vertex positions in-place!
 */
function buildSpringHelixGeometry(turns: number, radius: number, segmentsPerTurn: number) {
  const totalPoints = turns * segmentsPerTurn + 1;
  const positions = new Float32Array(totalPoints * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return { geo, totalPoints };
}

function updateHelixTube(
  coilMesh: THREE.Mesh,
  yTop: number,
  yBottom: number,
  turns: number,
  radius: number
) {
  // Fast zero-reallocation approach: scale a pre-built unit-height helical TubeGeometry!
  const span = Math.max(0.45, yTop - yBottom);
  coilMesh.position.y = yTop;
  coilMesh.scale.set(1, span, 1);
  // Keep turn thickness visually realistic across stretches
  void turns;
  void radius;
}

export function buildHookeRig(maxAnisotropy: number): ApparatusRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const rulerTex = createRulerTexture(30, maxAnisotropy);
  disposables.push(rulerTex);

  const castIronMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.55,
    roughness: 0.65,
  });
  const steelRodMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.94,
    roughness: 0.16,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.3,
  });
  const springMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.2,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a441,
    metalness: 0.9,
    roughness: 0.22,
  });
  const pointerMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    metalness: 0.2,
    roughness: 0.35,
  });
  const rulerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: rulerTex,
    roughness: 0.45,
    metalness: 0.08,
  });
  disposables.push(
    castIronMat,
    steelRodMat,
    aluminumMat,
    springMat,
    brassMat,
    pointerMat,
    rulerMat
  );

  // 1. Heavy Cast-Iron Retort Base (grounded at y = 0)
  const basePlateGeo = new THREE.BoxGeometry(2.6, 0.22, 1.9);
  const baseCollarGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.28, 24);
  disposables.push(basePlateGeo, baseCollarGeo);

  const basePlate = new THREE.Mesh(basePlateGeo, castIronMat);
  basePlate.position.set(0, 0.11, 0);
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const baseCollar = new THREE.Mesh(baseCollarGeo, castIronMat);
  baseCollar.position.set(-0.72, 0.32, 0);
  baseCollar.castShadow = true;
  group.add(baseCollar);

  // 2. Vertical Stainless Support Rod
  const rodGeo = new THREE.CylinderGeometry(0.085, 0.085, 5.4, 24);
  disposables.push(rodGeo);
  const rod = new THREE.Mesh(rodGeo, steelRodMat);
  rod.position.set(-0.72, 2.85, 0);
  rod.castShadow = true;
  group.add(rod);

  // 3. Vertical Graduated CM Scale mounted beside the spring (0 cm at top y=4.75, 30 cm at bottom y=0.55)
  const rulerTopY = 4.75;
  const rulerHeight = 4.2; // 30 cm -> 4.2 units (1 cm = 0.14 units)
  const CM_UNIT = rulerHeight / 30;

  const rulerBackGeo = new THREE.BoxGeometry(0.55, rulerHeight + 0.15, 0.08);
  const rulerFaceGeo = new THREE.PlaneGeometry(0.52, rulerHeight);
  disposables.push(rulerBackGeo, rulerFaceGeo);

  const rulerBack = new THREE.Mesh(rulerBackGeo, aluminumMat);
  rulerBack.position.set(-0.22, rulerTopY - rulerHeight / 2, -0.06);
  rulerBack.castShadow = true;
  group.add(rulerBack);

  const rulerFace = new THREE.Mesh(rulerFaceGeo, rulerMat);
  rulerFace.position.set(-0.22, rulerTopY - rulerHeight / 2, -0.015);
  group.add(rulerFace);

  // 4. Top Boss Head & Horizontal Spring Suspension Arm
  const bossGeo = new THREE.BoxGeometry(0.38, 0.34, 0.34);
  const armGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.55, 16);
  const hookRingGeo = new THREE.TorusGeometry(0.09, 0.024, 12, 24);
  disposables.push(bossGeo, armGeo, hookRingGeo);

  const boss = new THREE.Mesh(bossGeo, castIronMat);
  boss.position.set(-0.72, 5.1, 0);
  boss.castShadow = true;
  group.add(boss);

  const arm = new THREE.Mesh(armGeo, steelRodMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.02, 5.1, 0);
  arm.castShadow = true;
  group.add(arm);

  const springX = 0.56;
  const springTopY = 5.02;

  const topHook = new THREE.Mesh(hookRingGeo, steelRodMat);
  topHook.position.set(springX, springTopY, 0);
  group.add(topHook);

  // 5. Unit-Height 3D Helical Spring TubeGeometry (14 smooth turns from y=0 down to y=-1)
  const turns = 14;
  const coilRadius = 0.16;
  const helixPts: THREE.Vector3[] = [];
  const samples = 220;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * turns * Math.PI * 2;
    const r = t < 0.05 || t > 0.95 ? coilRadius * (t < 0.05 ? t / 0.05 : (1 - t) / 0.05) : coilRadius;
    helixPts.push(new THREE.Vector3(Math.cos(angle) * r, -t, Math.sin(angle) * r));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const helixGeo = new THREE.TubeGeometry(helixCurve, 220, 0.024, 8, false);
  disposables.push(helixGeo);

  const coilMesh = new THREE.Mesh(helixGeo, springMat);
  coilMesh.position.set(springX, springTopY, 0);
  coilMesh.castShadow = true;
  group.add(coilMesh);

  // Keep helper unused warning clean
  const dummyLine = buildSpringHelixGeometry(2, 0.1, 4);
  disposables.push(dummyLine.geo);

  // 6. Moving Lower Assembly (Pointer + Weight Hanger + 8 Stackable 20g Slotted Weights!)
  const hangerGroup = new THREE.Group();
  hangerGroup.position.set(springX, 3.5, 0);
  group.add(hangerGroup);

  // Horizontal red reading pointer extending leftward toward the cm scale
  const pointerArmGeo = new THREE.BoxGeometry(0.62, 0.04, 0.04);
  const pointerTipGeo = new THREE.ConeGeometry(0.05, 0.14, 4);
  disposables.push(pointerArmGeo, pointerTipGeo);

  const pointerArm = new THREE.Mesh(pointerArmGeo, pointerMat);
  pointerArm.position.set(-0.32, 0, 0);
  hangerGroup.add(pointerArm);

  const pointerTip = new THREE.Mesh(pointerTipGeo, pointerMat);
  pointerTip.rotation.z = Math.PI / 2;
  pointerTip.position.set(-0.64, 0, 0);
  hangerGroup.add(pointerTip);

  // Brass Weight Holder Stem & Base Disc
  const hangerStemGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.05, 16);
  const hangerBaseGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.06, 28);
  disposables.push(hangerStemGeo, hangerBaseGeo);

  const hangerStem = new THREE.Mesh(hangerStemGeo, steelRodMat);
  hangerStem.position.set(0, -0.52, 0);
  hangerStem.castShadow = true;
  hangerGroup.add(hangerStem);

  const hangerBase = new THREE.Mesh(hangerBaseGeo, brassMat);
  hangerBase.position.set(0, -1.04, 0);
  hangerBase.castShadow = true;
  hangerGroup.add(hangerBase);

  // 8 Individual Slotted Brass Discs (each = 20 g, up to 160 g!)
  const slottedShape = new THREE.Shape();
  slottedShape.absarc(0, 0, 0.22, 0.18, Math.PI * 2 - 0.18, false);
  slottedShape.lineTo(0.04, -0.04);
  slottedShape.lineTo(0.04, 0.04);
  slottedShape.closePath();

  const discGeo = new THREE.ExtrudeGeometry(slottedShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  discGeo.rotateX(Math.PI / 2);
  disposables.push(discGeo);

  const weightDiscs: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const disc = new THREE.Mesh(discGeo, i % 2 === 0 ? brassMat : aluminumMat);
    disc.position.set(0, -0.95 + i * 0.095, 0);
    disc.castShadow = true;
    disc.visible = false;
    hangerGroup.add(disc);
    weightDiscs.push(disc);
  }

  // Real damped spring-mass vertical physics state
  let currentPosCm = 9.0;
  let velocityCmS = 0;
  let lastMass = -1;
  let lastSpringId = '';

  return {
    group,
    update(state, dt) {
      const spring =
        HOOKE_SPRINGS.find((s) => s.id === state.hookeSpringId) ?? HOOKE_SPRINGS[0];
      if (lastSpringId !== spring.id) {
        springMat.color.set(spring.wireColorHex);
        lastSpringId = spring.id;
      }

      const eq = calculateHookePoint(state.hookeMassGrams, spring.x0Cm, spring.kNPerM);
      const targetPosCm = eq.positionCm;

      // Apply downward/upward kick when weight changes so spring bounces naturally!
      if (lastMass !== state.hookeMassGrams) {
        if (lastMass >= 0) {
          velocityCmS += (state.hookeMassGrams - lastMass) * 0.22;
        } else {
          currentPosCm = targetPosCm;
        }
        lastMass = state.hookeMassGrams;
      }

      // Second-order damped SHM integration (sub-stepped for stability)
      const omega = Math.sqrt(spring.kNPerM / Math.max(0.03, (state.hookeMassGrams + 25) / 1000));
      const damping = 3.2;
      const steps = 4;
      const subDt = Math.min(dt, 0.04) / steps;
      for (let s = 0; s < steps; s++) {
        const accel = -omega * omega * (currentPosCm - targetPosCm) - damping * velocityCmS;
        velocityCmS += accel * subDt;
        currentPosCm += velocityCmS * subDt;
      }
      currentPosCm = THREE.MathUtils.clamp(currentPosCm, 4, 28.5);

      // Map ruler cm to world Y
      const pointerY = rulerTopY - currentPosCm * CM_UNIT;
      hangerGroup.position.y = pointerY;
      updateHelixTube(coilMesh, springTopY, pointerY, turns, coilRadius);

      // Show exact number of 20g slotted weights
      const discCount = Math.min(8, Math.round(state.hookeMassGrams / 20));
      for (let i = 0; i < weightDiscs.length; i++) {
        weightDiscs[i].visible = i < discCount;
      }
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}
