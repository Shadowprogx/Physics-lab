import * as THREE from 'three';
import { DIELECTRIC_MATERIALS } from '../data/experiments';
import { calculateCapacitorMetrics } from '../physics/calculations';
import type { LabSimState } from '../physics/types';
import type { ApparatusRig } from './buildVernier';
import { createBrushedMetalBump, createMultimeterLcd } from './textures';

/**
 * Realistic 3D Parallel-Plate Capacitor & Digital Multimeter — Experiment 04
 * Features graduated rail bench, two circular machined aluminum plates,
 * smoothly sliding dielectric slab, toggleable 3D E-field arrows, red/black leads,
 * and a live updating 3D Digital Multimeter LCD!
 */
export function buildDielectricRig(maxAnisotropy: number): ApparatusRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const bump = createBrushedMetalBump(maxAnisotropy);
  const lcd = createMultimeterLcd(maxAnisotropy);
  disposables.push(bump, lcd);

  const railMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.72,
    roughness: 0.35,
  });
  const plateAluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe4ee,
    metalness: 0.92,
    roughness: 0.2,
    bumpMap: bump,
    bumpScale: 0.008,
    clearcoat: 0.25,
  });
  const insulatorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.15,
    roughness: 0.65,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.9,
    roughness: 0.22,
  });
  const dielectricMat = new THREE.MeshPhysicalMaterial({
    color: 0x67e8f9,
    metalness: 0.05,
    roughness: 0.15,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const meterBodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.12,
    roughness: 0.55,
  });
  const meterHolsterMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.08,
    roughness: 0.62,
  });
  const lcdMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: lcd.texture,
    roughness: 0.22,
    metalness: 0.05,
  });
  const redCableMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.45,
    metalness: 0.05,
  });
  const blackCableMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.5,
    metalness: 0.08,
  });
  const fieldArrowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  disposables.push(
    railMat,
    plateAluminumMat,
    insulatorMat,
    brassMat,
    dielectricMat,
    meterBodyMat,
    meterHolsterMat,
    lcdMat,
    redCableMat,
    blackCableMat,
    fieldArrowMat
  );

  // 1. Graduated Optical Rail Track (grounded at y = 0)
  const capRoot = new THREE.Group();
  capRoot.position.set(-1.05, 0, 0);
  group.add(capRoot);

  const railBaseGeo = new THREE.BoxGeometry(3.8, 0.28, 0.72);
  const railFootGeo = new THREE.BoxGeometry(0.28, 0.16, 1.3);
  disposables.push(railBaseGeo, railFootGeo);

  const railBase = new THREE.Mesh(railBaseGeo, railMat);
  railBase.position.set(0, 0.24, 0);
  railBase.castShadow = true;
  railBase.receiveShadow = true;
  capRoot.add(railBase);

  const footL = new THREE.Mesh(railFootGeo, insulatorMat);
  footL.position.set(-1.75, 0.08, 0);
  footL.castShadow = true;
  const footR = new THREE.Mesh(railFootGeo, insulatorMat);
  footR.position.set(1.75, 0.08, 0);
  footR.castShadow = true;
  capRoot.add(footL, footR);

  // 2. Helper to build a Capacitor Plate Carriage (Fixed Left + Movable Right)
  const createPlateCarrier = (isPositive: boolean) => {
    const carrier = new THREE.Group();
    const blockGeo = new THREE.BoxGeometry(0.42, 0.34, 0.82);
    const stemGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.95, 16);
    const plateGeo = new THREE.CylinderGeometry(1.0, 1.0, 0.06, 48);
    const jackGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.16, 16);
    disposables.push(blockGeo, stemGeo, plateGeo, jackGeo);

    const block = new THREE.Mesh(blockGeo, insulatorMat);
    block.position.set(0, 0.44, 0);
    block.castShadow = true;
    carrier.add(block);

    const stem = new THREE.Mesh(stemGeo, insulatorMat);
    stem.position.set(0, 1.05, 0);
    stem.castShadow = true;
    carrier.add(stem);

    const plate = new THREE.Mesh(plateGeo, plateAluminumMat);
    plate.rotation.z = Math.PI / 2;
    plate.position.set(0, 1.9, 0);
    plate.castShadow = true;
    plate.receiveShadow = true;
    carrier.add(plate);

    const jack = new THREE.Mesh(jackGeo, isPositive ? redCableMat : blackCableMat);
    jack.rotation.z = Math.PI / 2;
    jack.position.set(isPositive ? -0.1 : 0.1, 1.9, 0);
    carrier.add(jack);

    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.18, 16),
      brassMat
    );
    disposables.push(screw.geometry);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(0, 0.44, 0.48);
    carrier.add(screw);

    return { carrier, plate };
  };

  const leftPlate = createPlateCarrier(true);
  const rightPlate = createPlateCarrier(false);
  capRoot.add(leftPlate.carrier, rightPlate.carrier);

  // 3. Interchangeable Dielectric Slab (slides smoothly vertically/horizontally into the gap!)
  const slabGroup = new THREE.Group();
  capRoot.add(slabGroup);

  const slabGeo = new THREE.BoxGeometry(1, 2.25, 2.25);
  const slabHandleGeo = new THREE.BoxGeometry(0.14, 0.22, 0.55);
  disposables.push(slabGeo, slabHandleGeo);

  const slabMesh = new THREE.Mesh(slabGeo, dielectricMat);
  slabMesh.renderOrder = 2;
  slabGroup.add(slabMesh);

  const slabHandle = new THREE.Mesh(slabHandleGeo, insulatorMat);
  slabHandle.position.set(0, 1.22, 0);
  slabGroup.add(slabHandle);

  // 4. 3D Electric Field Arrows inside the gap
  const fieldGroup = new THREE.Group();
  capRoot.add(fieldGroup);
  const arrowShaftGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.55, 8);
  const arrowHeadGeo = new THREE.ConeGeometry(0.055, 0.16, 12);
  disposables.push(arrowShaftGeo, arrowHeadGeo);

  const fieldArrows: THREE.Group[] = [];
  const arrowCoords: [number, number][] = [
    [0, 0],
    [0.45, 0],
    [-0.45, 0],
    [0, 0.45],
    [0, -0.45],
    [0.32, 0.32],
    [-0.32, -0.32],
  ];
  for (const [dy, dz] of arrowCoords) {
    const a = new THREE.Group();
    const shaft = new THREE.Mesh(arrowShaftGeo, fieldArrowMat);
    shaft.rotation.z = -Math.PI / 2;
    const head = new THREE.Mesh(arrowHeadGeo, fieldArrowMat);
    head.rotation.z = -Math.PI / 2;
    head.position.x = 0.3;
    a.add(shaft, head);
    a.position.set(0, 1.9 + dy, dz);
    fieldGroup.add(a);
    fieldArrows.push(a);
  }

  // 5. Realistic 3D Digital Multimeter on right side of bench!
  const meterGroup = new THREE.Group();
  meterGroup.position.set(2.35, 0.0, 0.45);
  meterGroup.rotation.y = -0.38;
  group.add(meterGroup);

  const meterTilt = new THREE.Group();
  meterTilt.position.set(0, 0.92, 0);
  meterTilt.rotation.x = -0.42;
  meterGroup.add(meterTilt);

  const holsterGeo = new THREE.BoxGeometry(1.48, 2.15, 0.44);
  const faceGeo = new THREE.BoxGeometry(1.32, 1.98, 0.46);
  const lcdGeo = new THREE.PlaneGeometry(1.12, 0.58);
  const dialGeo = new THREE.CylinderGeometry(0.36, 0.38, 0.12, 32);
  const dialBarGeo = new THREE.BoxGeometry(0.08, 0.62, 0.15);
  const kickGeo = new THREE.BoxGeometry(0.8, 1.15, 0.08);
  disposables.push(holsterGeo, faceGeo, lcdGeo, dialGeo, dialBarGeo, kickGeo);

  const holster = new THREE.Mesh(holsterGeo, meterHolsterMat);
  holster.castShadow = true;
  holster.receiveShadow = true;
  meterTilt.add(holster);

  const meterFace = new THREE.Mesh(faceGeo, meterBodyMat);
  meterFace.position.z = 0.01;
  meterTilt.add(meterFace);

  const lcdScreen = new THREE.Mesh(lcdGeo, lcdMat);
  lcdScreen.position.set(0, 0.56, 0.245);
  meterTilt.add(lcdScreen);

  const dial = new THREE.Mesh(dialGeo, insulatorMat);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0, -0.14, 0.25);
  meterTilt.add(dial);

  const dialBar = new THREE.Mesh(dialBarGeo, meterHolsterMat);
  dialBar.position.set(0, -0.14, 0.29);
  dialBar.rotation.z = -0.65;
  meterTilt.add(dialBar);

  // Meter Banana Plug Sockets
  const socketGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.06, 18);
  disposables.push(socketGeo);
  const redSocket = new THREE.Mesh(socketGeo, redCableMat);
  redSocket.rotation.x = Math.PI / 2;
  redSocket.position.set(-0.34, -0.76, 0.24);
  const blkSocket = new THREE.Mesh(socketGeo, blackCableMat);
  blkSocket.rotation.x = Math.PI / 2;
  blkSocket.position.set(0.34, -0.76, 0.24);
  meterTilt.add(redSocket, blkSocket);

  // Kickstand behind multimeter
  const kickstand = new THREE.Mesh(kickGeo, insulatorMat);
  kickstand.position.set(0, 0.58, -0.58);
  kickstand.rotation.x = 0.45;
  kickstand.castShadow = true;
  meterGroup.add(kickstand);

  // 6. Curved Red & Black Connecting Cables running from Capacitor Plates to Multimeter
  const redCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.45, 1.9, 0),
    new THREE.Vector3(-1.55, 0.9, 0.85),
    new THREE.Vector3(0.4, 0.16, 1.15),
    new THREE.Vector3(1.9, 0.28, 0.85),
  ]);
  const blackCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.65, 1.9, 0),
    new THREE.Vector3(-0.4, 0.75, 0.72),
    new THREE.Vector3(0.95, 0.15, 0.95),
    new THREE.Vector3(2.45, 0.28, 0.65),
  ]);
  const redCableGeo = new THREE.TubeGeometry(redCurve, 36, 0.032, 8, false);
  const blackCableGeo = new THREE.TubeGeometry(blackCurve, 36, 0.032, 8, false);
  disposables.push(redCableGeo, blackCableGeo);
  const redCable = new THREE.Mesh(redCableGeo, redCableMat);
  redCable.castShadow = true;
  const blackCable = new THREE.Mesh(blackCableGeo, blackCableMat);
  blackCable.castShadow = true;
  group.add(redCable, blackCable);

  let currentGap = 0.45;
  let currentSlabY = 1.9;
  let lastLcdKey = '';

  return {
    group,
    update(state, dt, elapsed) {
      const matSpec =
        DIELECTRIC_MATERIALS.find((m) => m.id === state.dielectricMaterialId) ??
        DIELECTRIC_MATERIALS[2];

      // Visually clear separation mapping (1.5..8 mm -> 0.26..1.25 world units)
      const targetGap = 0.14 + state.capacitorSeparationMm * 0.14;
      currentGap = THREE.MathUtils.damp(currentGap, targetGap, 10, dt);

      leftPlate.carrier.position.x = -currentGap / 2 - 0.04;
      rightPlate.carrier.position.x = currentGap / 2 + 0.04;

      // Scale circular plate diameter cleanly with D (150..240 mm)
      const plateScale = state.capacitorDiameterMm / 200;
      leftPlate.plate.scale.set(1, 1, 1);
      leftPlate.plate.scale.set(plateScale, 1, plateScale);
      rightPlate.plate.scale.set(plateScale, 1, plateScale);

      // Slide dielectric slab smoothly IN (y = 1.9) or OUT (y = 4.25)
      const targetSlabY = state.dielectricInserted ? 1.9 : 4.35;
      currentSlabY = THREE.MathUtils.damp(currentSlabY, targetSlabY, 8, dt);
      slabGroup.position.set(0, currentSlabY, 0);
      slabMesh.scale.set(Math.max(0.08, currentGap * 0.84), plateScale, plateScale);

      // Update slab material look
      dielectricMat.color.set(matSpec.colorHex);
      dielectricMat.opacity = matSpec.opacity;
      dielectricMat.transparent = matSpec.opacity < 0.98;
      dielectricMat.roughness = matSpec.roughness;

      // Toggle & animate 3D Electric Field arrows
      fieldGroup.visible = state.showElectricField;
      if (state.showElectricField) {
        const arrowScaleX = Math.max(0.28, (currentGap - 0.08) / 0.72);
        const pulse = 0.92 + Math.sin(elapsed * 3.5) * 0.08;
        for (const a of fieldArrows) {
          a.scale.set(arrowScaleX * pulse, 1, 1);
        }
      }

      // Refresh 3D Multimeter LCD only when readout changes
      const metrics = calculateCapacitorMetrics(
        state.capacitorDiameterMm,
        state.capacitorSeparationMm,
        matSpec.k,
        state.dielectricInserted
      );
      const lcdKey = `${metrics.cNanoF.toFixed(4)}_${matSpec.id}_${state.dielectricInserted}`;
      if (lcdKey !== lastLcdKey) {
        lastLcdKey = lcdKey;
        lcd.update(metrics.cNanoF, matSpec.id, state.dielectricInserted);
      }
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}
