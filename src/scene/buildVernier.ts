import * as THREE from 'three';
import type { LabSimState } from '../physics/types';
import {
  createBrushedMetalBump,
  createVernierMainScaleTexture,
  createVernierSliderTexture,
} from './textures';

export interface ApparatusRig {
  group: THREE.Group;
  update: (state: LabSimState, dt: number, elapsed: number) => void;
  dispose: () => void;
}

/**
 * Realistic 3D Stainless-Steel Vernier Caliper (0-160 mm, 0.05 mm)
 * Scale mapping: 100 mm = 4.0 Three.js world units (1 mm = 0.04 units)
 */
export function buildVernierRig(maxAnisotropy: number): ApparatusRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const MM = 0.04;

  const bump = createBrushedMetalBump(maxAnisotropy);
  const mainScaleTex = createVernierMainScaleTexture(maxAnisotropy);
  const vernierTex = createVernierSliderTexture(maxAnisotropy);
  disposables.push(bump, mainScaleTex, vernierTex);

  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0xaab6c4,
    metalness: 0.82,
    roughness: 0.36,
    bumpMap: bump,
    bumpScale: 0.008,
    clearcoat: 0.1,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x4f5d70,
    metalness: 0.8,
    roughness: 0.42,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99336,
    metalness: 0.88,
    roughness: 0.3,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb56b3e,
    metalness: 0.84,
    roughness: 0.34,
  });
  const mainScaleMat = new THREE.MeshStandardMaterial({
    color: 0xd5dde6,
    map: mainScaleTex,
    metalness: 0.32,
    roughness: 0.5,
  });
  const vernierScaleMat = new THREE.MeshStandardMaterial({
    color: 0xd5dde6,
    map: vernierTex,
    metalness: 0.32,
    roughness: 0.48,
  });
  const standWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a1e,
    metalness: 0.05,
    roughness: 0.72,
  });
  disposables.push(
    steelMat,
    darkSteelMat,
    brassMat,
    copperMat,
    mainScaleMat,
    vernierScaleMat,
    standWoodMat
  );

  // Caliper elevation cradle pedestals grounded firmly under the beam (no floating gap!)
  const cradleBaseGeo = new THREE.BoxGeometry(0.54, 0.14, 1.05);
  const cradlePillarGeo = new THREE.BoxGeometry(0.32, 1.15, 0.34);
  const cradleSaddleGeo = new THREE.BoxGeometry(0.36, 0.08, 0.24);
  disposables.push(cradleBaseGeo, cradlePillarGeo, cradleSaddleGeo);

  for (const cx of [-2.68, 2.85]) {
    const base = new THREE.Mesh(cradleBaseGeo, standWoodMat);
    base.position.set(cx, 0.07, -0.06);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const pillar = new THREE.Mesh(cradlePillarGeo, standWoodMat);
    pillar.position.set(cx, 0.69, -0.06);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);

    const saddle = new THREE.Mesh(cradleSaddleGeo, brassMat);
    saddle.position.set(cx, 1.27, -0.04);
    group.add(saddle);
  }

  // Main caliper assembly resting flush on cradle saddles
  const caliperRoot = new THREE.Group();
  caliperRoot.position.set(-2.4, 1.56, 0);
  caliperRoot.rotation.x = -0.1;
  group.add(caliperRoot);

  // 1. Fixed Main Beam (length ~ 7.4 units = 185 mm)
  const beamGeo = new THREE.BoxGeometry(7.2, 0.56, 0.12);
  disposables.push(beamGeo);
  const beam = new THREE.Mesh(beamGeo, steelMat);
  beam.position.set(3.2, 0, 0);
  beam.castShadow = true;
  beam.receiveShadow = true;
  caliperRoot.add(beam);

  // Main scale engraved front face (offset slightly forward to avoid Z-fighting)
  const scalePlateGeo = new THREE.PlaneGeometry(7.16, 0.54);
  disposables.push(scalePlateGeo);
  const scalePlate = new THREE.Mesh(scalePlateGeo, mainScaleMat);
  scalePlate.position.set(3.2, 0, 0.064);
  caliperRoot.add(scalePlate);

  // 2. Fixed Outside Jaw (ExtrudeGeometry with crisp tapered tip!)
  const outsideJawShape = new THREE.Shape();
  outsideJawShape.moveTo(-0.46, 0.28);
  outsideJawShape.lineTo(0.0, 0.28);
  outsideJawShape.lineTo(0.0, -1.52);
  outsideJawShape.lineTo(-0.18, -1.32);
  outsideJawShape.lineTo(-0.46, -0.68);
  outsideJawShape.closePath();

  const jawExtrude = new THREE.ExtrudeGeometry(outsideJawShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  disposables.push(jawExtrude);
  const fixedOutJaw = new THREE.Mesh(jawExtrude, steelMat);
  fixedOutJaw.position.set(0, 0, -0.07);
  fixedOutJaw.castShadow = true;
  caliperRoot.add(fixedOutJaw);

  // 3. Fixed Inside Jaw (top horn)
  const insideJawShape = new THREE.Shape();
  insideJawShape.moveTo(-0.34, 0.28);
  insideJawShape.lineTo(0.0, 0.28);
  insideJawShape.lineTo(0.0, 0.92);
  insideJawShape.lineTo(-0.14, 0.78);
  insideJawShape.lineTo(-0.34, 0.45);
  insideJawShape.closePath();

  const insideExtrude = new THREE.ExtrudeGeometry(insideJawShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  disposables.push(insideExtrude);
  const fixedInJaw = new THREE.Mesh(insideExtrude, steelMat);
  fixedInJaw.position.set(0, 0, -0.05);
  fixedInJaw.castShadow = true;
  caliperRoot.add(fixedInJaw);

  // 4. Sliding Vernier Carriage Group (moves along +X by vernierMm * MM)
  const sliderGroup = new THREE.Group();
  caliperRoot.add(sliderGroup);

  // Movable outside jaw (mirrored profile)
  const movOutShape = new THREE.Shape();
  movOutShape.moveTo(0.0, 0.28);
  movOutShape.lineTo(0.46, 0.28);
  movOutShape.lineTo(0.46, -0.68);
  movOutShape.lineTo(0.18, -1.32);
  movOutShape.lineTo(0.0, -1.52);
  movOutShape.closePath();
  const movOutGeo = new THREE.ExtrudeGeometry(movOutShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  disposables.push(movOutGeo);
  const movOutJaw = new THREE.Mesh(movOutGeo, steelMat);
  movOutJaw.position.set(0, 0, -0.07);
  movOutJaw.castShadow = true;
  sliderGroup.add(movOutJaw);

  // Movable inside jaw
  const movInShape = new THREE.Shape();
  movInShape.moveTo(0.0, 0.28);
  movInShape.lineTo(0.34, 0.28);
  movInShape.lineTo(0.34, 0.45);
  movInShape.lineTo(0.14, 0.78);
  movInShape.lineTo(0.0, 0.92);
  movInShape.closePath();
  const movInGeo = new THREE.ExtrudeGeometry(movInShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  disposables.push(movInGeo);
  const movInJaw = new THREE.Mesh(movInGeo, steelMat);
  movInJaw.position.set(0, 0, -0.05);
  movInJaw.castShadow = true;
  sliderGroup.add(movInJaw);

  // Carriage top & bottom rails wrapping the main beam
  const carriageTopGeo = new THREE.BoxGeometry(1.9, 0.18, 0.2);
  const carriageBotGeo = new THREE.BoxGeometry(1.9, 0.28, 0.2);
  disposables.push(carriageTopGeo, carriageBotGeo);

  const carriageTop = new THREE.Mesh(carriageTopGeo, steelMat);
  carriageTop.position.set(0.95, 0.36, 0.01);
  carriageTop.castShadow = true;
  sliderGroup.add(carriageTop);

  const carriageBot = new THREE.Mesh(carriageBotGeo, steelMat);
  carriageBot.position.set(0.95, -0.38, 0.01);
  carriageBot.castShadow = true;
  sliderGroup.add(carriageBot);

  // Vernier engraved scale bevel strip on bottom carriage
  const vernierFaceGeo = new THREE.PlaneGeometry(1.82, 0.26);
  disposables.push(vernierFaceGeo);
  const vernierFace = new THREE.Mesh(vernierFaceGeo, vernierScaleMat);
  vernierFace.position.set(0.95, -0.37, 0.114);
  sliderGroup.add(vernierFace);

  // Red zero-index pointer triangle on vernier slider
  const pointerGeo = new THREE.ConeGeometry(0.038, 0.09, 3);
  const pointerMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.3,
    metalness: 0.2,
  });
  disposables.push(pointerGeo, pointerMat);
  const zeroMarker = new THREE.Mesh(pointerGeo, pointerMat);
  zeroMarker.position.set(0.18, -0.22, 0.12);
  sliderGroup.add(zeroMarker);

  // Thumb roller wheel
  const rollerGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.12, 24);
  disposables.push(rollerGeo);
  const roller = new THREE.Mesh(rollerGeo, darkSteelMat);
  roller.rotation.x = Math.PI / 2;
  roller.position.set(1.72, -0.58, 0.02);
  sliderGroup.add(roller);

  // Retainer / Lock thumb screw on top of carriage
  const screwStemGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.24, 16);
  const screwHeadGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.11, 20);
  disposables.push(screwStemGeo, screwHeadGeo);
  const lockScrewGroup = new THREE.Group();
  lockScrewGroup.position.set(1.05, 0.52, 0.01);
  const screwStem = new THREE.Mesh(screwStemGeo, brassMat);
  const screwHead = new THREE.Mesh(screwHeadGeo, brassMat);
  screwHead.position.y = 0.13;
  lockScrewGroup.add(screwStem, screwHead);
  sliderGroup.add(lockScrewGroup);

  // 5. Extending Depth Probe Rod (runs in back groove and sticks out the right end!)
  const depthRodGeo = new THREE.BoxGeometry(6.8, 0.1, 0.05);
  disposables.push(depthRodGeo);
  const depthRod = new THREE.Mesh(depthRodGeo, darkSteelMat);
  depthRod.position.set(3.4, 0, -0.085);
  sliderGroup.add(depthRod);

  // 6. Workpieces placed accurately between the jaws
  const workpieceGroup = new THREE.Group();
  caliperRoot.add(workpieceGroup);

  // Cylinder (Brass)
  const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1.0, 32);
  disposables.push(cylGeo);
  const cylinderMesh = new THREE.Mesh(cylGeo, brassMat);
  cylinderMesh.castShadow = true;
  cylinderMesh.receiveShadow = true;
  workpieceGroup.add(cylinderMesh);

  // Cuboid (Brushed Copper/Aluminum block)
  const cuboidGeo = new THREE.BoxGeometry(1, 0.72, 0.56);
  disposables.push(cuboidGeo);
  const cuboidMesh = new THREE.Mesh(cuboidGeo, copperMat);
  cuboidMesh.castShadow = true;
  cuboidMesh.receiveShadow = true;
  workpieceGroup.add(cuboidMesh);

  // Ring (for inside jaws!)
  const ringGeo = new THREE.TorusGeometry(0.5, 0.1, 18, 40);
  disposables.push(ringGeo);
  const ringMesh = new THREE.Mesh(ringGeo, brassMat);
  ringMesh.castShadow = true;
  workpieceGroup.add(ringMesh);

  let currentMm = 24.7;
  let lockAngle = 0;

  return {
    group,
    update(state, dt) {
      currentMm = THREE.MathUtils.damp(currentMm, state.vernierMm, 10, dt);
      const xOffset = currentMm * MM;
      sliderGroup.position.x = xOffset;

      // Spin thumb roller slightly with movement
      roller.rotation.z = -xOffset * 4.5;

      // Lock screw tightens down when locked
      const targetLockY = state.vernierLocked ? 0.47 : 0.55;
      lockScrewGroup.position.y = THREE.MathUtils.damp(
        lockScrewGroup.position.y,
        targetLockY,
        12,
        dt
      );
      const targetLockRot = state.vernierLocked ? Math.PI * 1.5 : 0;
      lockAngle = THREE.MathUtils.damp(lockAngle, targetLockRot, 12, dt);
      lockScrewGroup.rotation.y = lockAngle;

      // Update workpiece visibility & exact clamping geometry
      cylinderMesh.visible =
        state.vernierWorkpiece === 'cylinder_d' || state.vernierWorkpiece === 'cylinder_h';
      cuboidMesh.visible = state.vernierWorkpiece === 'cuboid_l';
      ringMesh.visible = state.vernierWorkpiece === 'ring';

      const gap = Math.max(0.12, xOffset);

      if (state.vernierWorkpiece === 'cylinder_d') {
        // Measuring diameter horizontally between outside jaws
        cylinderMesh.rotation.set(Math.PI / 2, 0, 0);
        cylinderMesh.scale.set(gap, 1.35, gap);
        cylinderMesh.position.set(gap / 2, -0.88, 0);
      } else if (state.vernierWorkpiece === 'cylinder_h') {
        // Measuring height along axis between outside jaws
        cylinderMesh.rotation.set(0, 0, Math.PI / 2);
        cylinderMesh.scale.set(0.75, gap, 0.75);
        cylinderMesh.position.set(gap / 2, -0.88, 0);
      } else if (state.vernierWorkpiece === 'cuboid_l') {
        cuboidMesh.scale.set(gap, 1, 1);
        cuboidMesh.position.set(gap / 2, -0.88, 0);
      } else if (state.vernierWorkpiece === 'ring') {
        const innerR = Math.max(0.22, gap / 2);
        ringMesh.scale.set(innerR * 2, innerR * 2, 1.4);
        ringMesh.position.set(gap / 2, 0.68, 0);
      }
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}
