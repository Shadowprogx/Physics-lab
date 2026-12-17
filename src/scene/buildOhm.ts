import * as THREE from 'three';
import { calculateOhmCircuit } from '../physics/calculations';
import type { LabSimState, OhmCircuitMode } from '../physics/types';
import type { ApparatusRig } from './buildVernier';
import {
  createBlueCircuitBoardTexture,
  createDualMeterLcd,
} from './textures';

/**
 * Standard 4-band resistor color codes (digits 0..9)
 */
const BAND_COLORS: Record<number, number> = {
  0: 0x111827, // Black
  1: 0x7c2d12, // Brown
  2: 0xdc2626, // Red
  3: 0xf97316, // Orange
  4: 0xeab308, // Yellow
  5: 0x16a34a, // Green
  6: 0x2563eb, // Blue
  7: 0x7c3aed, // Violet
  8: 0x64748b, // Grey
  9: 0xf8fafc, // White
};

function getResistorBandHexes(ohms: number): [number, number, number] {
  const rounded = Math.max(10, Math.round(ohms));
  const str = String(rounded);
  const d1 = Number(str[0]) || 1;
  const d2 = Number(str[1]) || 0;
  const mult = Math.max(0, str.length - 2);
  return [
    BAND_COLORS[d1] ?? 0x7c2d12,
    BAND_COLORS[d2] ?? 0x111827,
    BAND_COLORS[mult] ?? 0x7c2d12,
  ];
}

function makeWireMesh(
  points: THREE.Vector3[],
  material: THREE.Material,
  disposables: { dispose: () => void }[],
  radius = 0.026
): { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3 } {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 36, radius, 10, false);
  disposables.push(geo);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  return { mesh, curve };
}

function makePlug(
  pos: THREE.Vector3,
  material: THREE.Material,
  metalMat: THREE.Material,
  disposables: { dispose: () => void }[]
): THREE.Group {
  const g = new THREE.Group();
  const bodyGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.24, 14);
  const tipGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.08, 12);
  disposables.push(bodyGeo, tipGeo);
  const body = new THREE.Mesh(bodyGeo, material);
  body.position.y = 0.14;
  body.castShadow = true;
  const tip = new THREE.Mesh(tipGeo, metalMat);
  tip.position.y = 0.02;
  g.add(body, tip);
  g.position.copy(pos);
  return g;
}

/**
 * Realistic 3D Blue Physics Lab Circuit Trainer Board + Dual Yellow Multimeters — Experiment 05
 * Faithfully modeled after the lab bench photo:
 *  - Silver aluminum-framed royal blue plug-in socket board (4x3 white 9-hole pads)
 *  - Built-in 0–12V / 2A variable DC supply knob, fuse cap, DC +/- jacks & AC power switch
 *  - Two clear polycarbonate cylindrical plug-in resistor capsules (R1 & R2) with live color bands
 *  - Dynamic red/black banana jumper harnesses switching visibly between Single, Series & Parallel
 *  - Left yellow Digital Ammeter (mA, in Series) & Upper-Right yellow Digital Voltmeter (V, in Parallel)
 *  - Animated luminous current flow particles along active wires!
 */
export function buildOhmRig(maxAnisotropy: number): ApparatusRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const boardTex = createBlueCircuitBoardTexture(maxAnisotropy);
  const ammeterLcd = createDualMeterLcd(maxAnisotropy, 'ammeter');
  const voltmeterLcd = createDualMeterLcd(maxAnisotropy, 'voltmeter');
  disposables.push(boardTex, ammeterLcd, voltmeterLcd);

  // Materials
  const aluFrameMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe2ea,
    metalness: 0.85,
    roughness: 0.24,
  });
  const boardFaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: boardTex,
    roughness: 0.26,
    metalness: 0.12,
  });
  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.55,
    metalness: 0.12,
  });
  const redPlasticMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.38,
    metalness: 0.08,
  });
  const orangeWireMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.36,
    metalness: 0.08,
  });
  const blackWireMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.1,
  });
  const yellowMeterMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.38,
    metalness: 0.06,
  });
  const darkBezelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.52,
    metalness: 0.15,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.18,
  });
  const clearCapMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.04,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const ceramicBodyMat = new THREE.MeshStandardMaterial({
    color: 0xd6b98c,
    roughness: 0.48,
    metalness: 0.05,
  });
  const goldBandMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.85,
    roughness: 0.25,
  });
  const powerLedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const ammeterLcdMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ammeterLcd.texture,
    roughness: 0.28,
    emissive: 0x2d4a2d,
    emissiveIntensity: 0.18,
  });
  const voltmeterLcdMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: voltmeterLcd.texture,
    roughness: 0.28,
    emissive: 0x2d4a2d,
    emissiveIntensity: 0.18,
  });
  const electronMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
  });
  disposables.push(
    aluFrameMat,
    boardFaceMat,
    darkPlasticMat,
    redPlasticMat,
    orangeWireMat,
    blackWireMat,
    yellowMeterMat,
    darkBezelMat,
    chromeMat,
    clearCapMat,
    ceramicBodyMat,
    goldBandMat,
    powerLedMat,
    ammeterLcdMat,
    voltmeterLcdMat,
    electronMat
  );

  // =========================================================================
  // 1. BLUE CIRCUIT TRAINER BOARD (Centerpiece, gently tilted toward camera)
  // =========================================================================
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-0.05, 0.28, 0.42);
  boardGroup.rotation.x = 0.12;
  group.add(boardGroup);

  const boardW = 4.3;
  const boardH = 0.34;
  const boardD = 3.25;

  const aluChassisGeo = new THREE.BoxGeometry(boardW + 0.16, boardH, boardD + 0.16);
  const topPlateGeo = new THREE.PlaneGeometry(boardW, boardD);
  disposables.push(aluChassisGeo, topPlateGeo);

  const aluChassis = new THREE.Mesh(aluChassisGeo, aluFrameMat);
  aluChassis.castShadow = true;
  aluChassis.receiveShadow = true;
  boardGroup.add(aluChassis);

  const topPlate = new THREE.Mesh(topPlateGeo, boardFaceMat);
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = boardH / 2 + 0.004;
  topPlate.receiveShadow = true;
  boardGroup.add(topPlate);

  const surfaceY = boardH / 2 + 0.005;

  // Front control strip hardware (Fuse, 0-12V Rotary Knob, DC -/+ Posts, AC Rocker Switch)
  const fuseGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.18, 18);
  const knobBaseGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.22, 24);
  const knobCapGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.05, 20);
  const knobPointerGeo = new THREE.BoxGeometry(0.03, 0.04, 0.12);
  const postBaseGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.14, 16);
  const switchBodyGeo = new THREE.BoxGeometry(0.46, 0.12, 0.28);
  const switchRockerGeo = new THREE.BoxGeometry(0.32, 0.1, 0.18);
  disposables.push(
    fuseGeo,
    knobBaseGeo,
    knobCapGeo,
    knobPointerGeo,
    postBaseGeo,
    switchBodyGeo,
    switchRockerGeo
  );

  // Fuse cap (front-left)
  const fuseMesh = new THREE.Mesh(fuseGeo, darkPlasticMat);
  fuseMesh.position.set(-1.52, surfaceY + 0.09, 1.2);
  fuseMesh.castShadow = true;
  boardGroup.add(fuseMesh);

  // Rotary 0–12V / 2A voltage knob (rotates live with state.ohmVoltageV!)
  const voltageKnobGroup = new THREE.Group();
  voltageKnobGroup.position.set(-0.64, surfaceY, 1.2);
  boardGroup.add(voltageKnobGroup);

  const knobBase = new THREE.Mesh(knobBaseGeo, darkPlasticMat);
  knobBase.position.y = 0.11;
  knobBase.castShadow = true;
  const knobCap = new THREE.Mesh(knobCapGeo, redPlasticMat);
  knobCap.position.y = 0.23;
  const knobPointer = new THREE.Mesh(knobPointerGeo, chromeMat);
  knobPointer.position.set(0, 0.255, -0.055);
  voltageKnobGroup.add(knobBase, knobCap, knobPointer);

  // DC Output binding posts (- black, + red)
  const dcNegPos = new THREE.Vector3(0.15, surfaceY, 1.2);
  const dcPosPos = new THREE.Vector3(0.55, surfaceY, 1.2);

  const dcNegPost = new THREE.Mesh(postBaseGeo, darkPlasticMat);
  dcNegPost.position.set(dcNegPos.x, surfaceY + 0.07, dcNegPos.z);
  const dcPosPost = new THREE.Mesh(postBaseGeo, redPlasticMat);
  dcPosPost.position.set(dcPosPos.x, surfaceY + 0.07, dcPosPos.z);
  boardGroup.add(dcNegPost, dcPosPost);

  // AC Power rocker switch (front-right)
  const switchFrame = new THREE.Mesh(switchBodyGeo, darkPlasticMat);
  switchFrame.position.set(1.42, surfaceY + 0.06, 1.2);
  boardGroup.add(switchFrame);

  const switchRocker = new THREE.Mesh(switchRockerGeo, powerLedMat);
  switchRocker.position.set(1.42, surfaceY + 0.12, 1.2);
  boardGroup.add(switchRocker);

  // =========================================================================
  // 2. TWO CLEAR CYLINDRICAL PLUG-IN RESISTOR CAPSULES (R1 & R2)
  // =========================================================================
  interface ResistorCapsuleHandle {
    root: THREE.Group;
    bandMats: [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial, THREE.MeshStandardMaterial];
  }

  function buildResistorCapsule(x: number, z: number): ResistorCapsuleHandle {
    const root = new THREE.Group();
    root.position.set(x, surfaceY, z);

    const baseRingGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.08, 28);
    const housingGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.44, 28);
    const lidRimGeo = new THREE.TorusGeometry(0.31, 0.022, 10, 28);
    const coreGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.34, 16);
    const leadGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8);
    const bandGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.036, 16);
    disposables.push(baseRingGeo, housingGeo, lidRimGeo, coreGeo, leadGeo, bandGeo);

    // Metallic blue-silver bottom mounting collar
    const baseRing = new THREE.Mesh(baseRingGeo, aluFrameMat);
    baseRing.position.y = 0.04;
    baseRing.castShadow = true;
    root.add(baseRing);

    // Internal ceramic resistor with color bands
    const lead = new THREE.Mesh(leadGeo, chromeMat);
    lead.rotation.z = Math.PI / 2;
    lead.position.y = 0.22;
    root.add(lead);

    const core = new THREE.Mesh(coreGeo, ceramicBodyMat);
    core.rotation.z = Math.PI / 2;
    core.position.y = 0.22;
    root.add(core);

    const bMat1 = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.4 });
    const bMat2 = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 });
    const bMat3 = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.4 });
    disposables.push(bMat1, bMat2, bMat3);

    const bandXs = [-0.1, -0.03, 0.04, 0.11];
    const bandMatArr = [bMat1, bMat2, bMat3, goldBandMat];
    for (let i = 0; i < 4; i++) {
      const band = new THREE.Mesh(bandGeo, bandMatArr[i]);
      band.rotation.z = Math.PI / 2;
      band.position.set(bandXs[i], 0.22, 0);
      root.add(band);
    }

    // Translucent clear polycarbonate cylinder housing (iconic feature in the photo!)
    const housing = new THREE.Mesh(housingGeo, clearCapMat);
    housing.position.y = 0.26;
    root.add(housing);

    const topRim = new THREE.Mesh(lidRimGeo, chromeMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 0.48;
    root.add(topRim);

    boardGroup.add(root);
    return { root, bandMats: [bMat1, bMat2, bMat3] };
  }

  // Board grid coordinates (4x3 white matrix centers match the texture):
  // Col 0: -1.42, Col 1: -0.47, Col 2: +0.47, Col 3: +1.42
  // Row 0 (back): -0.84, Row 1 (mid): -0.14, Row 2 (front): +0.56
  // Place R1 spanning Col 0->1 at Row 0/1, and R2 spanning Col 1->2 at Row 1/2 (like the photo!)
  const r1Capsule = buildResistorCapsule(-0.95, -0.48);
  const r2Capsule = buildResistorCapsule(0.0, 0.22);

  // Key socket anchor points in boardGroup local coordinates
  const r1In = new THREE.Vector3(-1.42, surfaceY, -0.48);
  const r1Out = new THREE.Vector3(-0.47, surfaceY, -0.48);
  const r2In = new THREE.Vector3(-0.47, surfaceY, 0.22);
  const r2Out = new THREE.Vector3(0.47, surfaceY, 0.22);
  const parallelInR2 = new THREE.Vector3(-1.42, surfaceY, 0.22);
  const parallelOutR1 = new THREE.Vector3(0.47, surfaceY, -0.48);

  // =========================================================================
  // 3. TWO YELLOW 3D DIGITAL MULTIMETERS (Left Ammeter & Upper-Right Voltmeter)
  // =========================================================================
  function buildYellowMultimeter(
    lcdMat: THREE.Material,
    dialAngle: number
  ): { root: THREE.Group; posJackLocal: THREE.Vector3; comJackLocal: THREE.Vector3 } {
    const root = new THREE.Group();

    const bodyGeo = new THREE.BoxGeometry(1.48, 0.42, 2.38);
    const faceGeo = new THREE.BoxGeometry(1.3, 0.04, 2.18);
    const lcdGeo = new THREE.PlaneGeometry(1.12, 0.56);
    const dialGeo = new THREE.CylinderGeometry(0.36, 0.38, 0.1, 24);
    const dialBarGeo = new THREE.BoxGeometry(0.08, 0.06, 0.62);
    const jackRingGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16);
    disposables.push(bodyGeo, faceGeo, lcdGeo, dialGeo, dialBarGeo, jackRingGeo);

    const body = new THREE.Mesh(bodyGeo, yellowMeterMat);
    body.castShadow = true;
    body.receiveShadow = true;
    root.add(body);

    const face = new THREE.Mesh(faceGeo, darkBezelMat);
    face.position.y = 0.215;
    root.add(face);

    const lcd = new THREE.Mesh(lcdGeo, lcdMat);
    lcd.rotation.x = -Math.PI / 2;
    lcd.position.set(0, 0.24, -0.64);
    root.add(lcd);

    const dial = new THREE.Mesh(dialGeo, darkPlasticMat);
    dial.position.set(0, 0.25, 0.15);
    const dialBar = new THREE.Mesh(dialBarGeo, yellowMeterMat);
    dialBar.position.set(0, 0.3, 0.15);
    dialBar.rotation.y = dialAngle;
    root.add(dial, dialBar);

    const posJackLocal = new THREE.Vector3(0.36, 0.24, 0.86);
    const comJackLocal = new THREE.Vector3(-0.36, 0.24, 0.86);

    const redRing = new THREE.Mesh(jackRingGeo, redPlasticMat);
    redRing.position.copy(posJackLocal);
    const blkRing = new THREE.Mesh(jackRingGeo, darkPlasticMat);
    blkRing.position.copy(comJackLocal);
    root.add(redRing, blkRing);

    return { root, posJackLocal, comJackLocal };
  }

  // Left Yellow Ammeter (flat/slightly tilted on left bench, reading mA)
  const ammeter = buildYellowMultimeter(ammeterLcdMat, -0.55);
  ammeter.root.position.set(-3.25, 0.36, 0.42);
  ammeter.root.rotation.set(0.24, 0.24, 0);
  group.add(ammeter.root);

  // Upper-Right Yellow Voltmeter (propped upright on kickstand like the photo!)
  const voltmeter = buildYellowMultimeter(voltmeterLcdMat, 0.65);
  voltmeter.root.position.set(2.95, 1.15, -0.78);
  voltmeter.root.rotation.set(1.02, -0.34, 0);
  group.add(voltmeter.root);

  // Kickstand behind upper-right voltmeter
  const standGeo = new THREE.BoxGeometry(0.9, 0.95, 0.08);
  disposables.push(standGeo);
  const stand = new THREE.Mesh(standGeo, darkPlasticMat);
  stand.position.set(3.08, 0.56, -1.28);
  stand.rotation.set(-0.28, -0.34, 0);
  stand.castShadow = true;
  group.add(stand);

  // Convert local anchors into root `group` space so wires span board ↔ multimeters seamlessly
  group.updateMatrixWorld(true);
  const toGroup = (obj: THREE.Object3D, v: THREE.Vector3) =>
    v.clone().applyMatrix4(obj.matrixWorld);

  const gDcPos = toGroup(boardGroup, dcPosPos);
  const gDcNeg = toGroup(boardGroup, dcNegPos);
  const gR1In = toGroup(boardGroup, r1In);
  const gR1Out = toGroup(boardGroup, r1Out);
  const gR2In = toGroup(boardGroup, r2In);
  const gR2Out = toGroup(boardGroup, r2Out);
  const gParIn2 = toGroup(boardGroup, parallelInR2);
  const gParOut1 = toGroup(boardGroup, parallelOutR1);

  const gAmmPos = toGroup(ammeter.root, ammeter.posJackLocal);
  const gAmmCom = toGroup(ammeter.root, ammeter.comJackLocal);
  const gVoltPos = toGroup(voltmeter.root, voltmeter.posJackLocal);
  const gVoltCom = toGroup(voltmeter.root, voltmeter.comJackLocal);

  // =========================================================================
  // 4. SHARED SUPPLY→AMMETER WIRE + MODE-SPECIFIC CIRCUIT HARNESSES
  // =========================================================================
  const sharedCurves: THREE.CatmullRomCurve3[] = [];
  const modeGroups: Record<OhmCircuitMode, THREE.Group> = {
    single: new THREE.Group(),
    series: new THREE.Group(),
    parallel: new THREE.Group(),
  };
  const modeCurves: Record<OhmCircuitMode, THREE.CatmullRomCurve3[]> = {
    single: [],
    series: [],
    parallel: [],
  };
  group.add(modeGroups.single, modeGroups.series, modeGroups.parallel);

  // Shared red wire 1: DC (+) → Ammeter (+) [Series Entry]
  {
    const w = makeWireMesh(
      [
        gDcPos.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(-0.35, 1.35, 2.05),
        new THREE.Vector3(-2.1, 1.15, 1.85),
        gAmmPos.clone().add(new THREE.Vector3(0, 0.14, 0)),
      ],
      redPlasticMat,
      disposables
    );
    group.add(w.mesh);
    sharedCurves.push(w.curve);
    group.add(makePlug(gDcPos, redPlasticMat, chromeMat, disposables));
    group.add(makePlug(gDcNeg, darkPlasticMat, chromeMat, disposables));
    group.add(makePlug(gAmmPos, redPlasticMat, chromeMat, disposables));
    group.add(makePlug(gAmmCom, darkPlasticMat, chromeMat, disposables));
    group.add(makePlug(gVoltPos, redPlasticMat, chromeMat, disposables));
    group.add(makePlug(gVoltCom, darkPlasticMat, chromeMat, disposables));
  }

  // Shared red wire 2: Ammeter (COM) → R1 Input Node
  {
    const w = makeWireMesh(
      [
        gAmmCom.clone().add(new THREE.Vector3(0, 0.14, 0)),
        new THREE.Vector3(-2.85, 1.55, 0.15),
        new THREE.Vector3(-2.05, 1.48, -0.35),
        gR1In.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      redPlasticMat,
      disposables
    );
    group.add(w.mesh);
    sharedCurves.push(w.curve);
    group.add(makePlug(gR1In, redPlasticMat, chromeMat, disposables));
  }

  // --- SINGLE MODE HARNESS (R1 only) ---
  {
    const mg = modeGroups.single;
    // Return: R1 Out → DC (-)
    const wRet = makeWireMesh(
      [
        gR1Out.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(-0.1, 1.25, 0.55),
        gDcNeg.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      blackWireMat,
      disposables
    );
    // Voltmeter (+) → R1 In, Voltmeter (COM) → R1 Out
    const wVp = makeWireMesh(
      [
        gR1In.clone().add(new THREE.Vector3(0, 0.22, 0)),
        new THREE.Vector3(-0.4, 1.95, -0.95),
        new THREE.Vector3(1.5, 1.8, -0.95),
        gVoltPos.clone().add(new THREE.Vector3(0, 0.12, 0.08)),
      ],
      redPlasticMat,
      disposables,
      0.02
    );
    const wVn = makeWireMesh(
      [
        gR1Out.clone().add(new THREE.Vector3(0, 0.22, 0)),
        new THREE.Vector3(0.75, 1.42, -0.45),
        gVoltCom.clone().add(new THREE.Vector3(0, 0.12, 0.08)),
      ],
      blackWireMat,
      disposables,
      0.02
    );
    mg.add(wRet.mesh, wVp.mesh, wVn.mesh);
    mg.add(makePlug(gR1Out, darkPlasticMat, chromeMat, disposables));
    modeCurves.single.push(wRet.curve);
  }

  // --- SERIES MODE HARNESS (R1 → R2 → DC -) ---
  {
    const mg = modeGroups.series;
    // Series link: R1 Out → R2 In (amber jumper for instant visual clarity!)
    const wBridge = makeWireMesh(
      [
        gR1Out.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(-0.52, 0.96, -0.1),
        gR2In.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      orangeWireMat,
      disposables
    );
    // Return: R2 Out → DC (-)
    const wRet = makeWireMesh(
      [
        gR2Out.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(0.45, 1.08, 1.05),
        gDcNeg.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      blackWireMat,
      disposables
    );
    // Voltmeter across total series chain (R1 In ↔ R2 Out)
    const wVp = makeWireMesh(
      [
        gR1In.clone().add(new THREE.Vector3(0, 0.22, 0)),
        new THREE.Vector3(-0.2, 1.98, -0.98),
        new THREE.Vector3(1.55, 1.78, -0.95),
        gVoltPos.clone().add(new THREE.Vector3(0, 0.12, 0.08)),
      ],
      redPlasticMat,
      disposables,
      0.02
    );
    const wVn = makeWireMesh(
      [
        gR2Out.clone().add(new THREE.Vector3(0, 0.22, 0)),
        new THREE.Vector3(1.45, 1.25, 0.18),
        gVoltCom.clone().add(new THREE.Vector3(0, 0.12, 0.08)),
      ],
      blackWireMat,
      disposables,
      0.02
    );
    mg.add(wBridge.mesh, wRet.mesh, wVp.mesh, wVn.mesh);
    mg.add(
      makePlug(gR1Out, orangeWireMat, chromeMat, disposables),
      makePlug(gR2In, orangeWireMat, chromeMat, disposables),
      makePlug(gR2Out, darkPlasticMat, chromeMat, disposables)
    );
    modeCurves.series.push(wBridge.curve, wRet.curve);
  }

  // --- PARALLEL MODE HARNESS (R1 || R2 — matching the photo & notebook sketch!) ---
  {
    const mg = modeGroups.parallel;
    // Input bus: R1 In → R2 In (red parallel branch)
    const wInBranch = makeWireMesh(
      [
        gR1In.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(-1.55, 1.02, 0.15),
        gParIn2.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      redPlasticMat,
      disposables
    );
    // R2 In bridge to R2 left pin
    const wInToR2 = makeWireMesh(
      [
        gParIn2.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(-1.02, 0.92, 0.58),
        gR2In.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      redPlasticMat,
      disposables
    );
    // Output bus: R1 Out → Parallel Out → R2 Out (black parallel junction)
    const wOutR1 = makeWireMesh(
      [
        gR1Out.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(0.0, 1.06, -0.45),
        gParOut1.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      blackWireMat,
      disposables
    );
    const wOutJoin = makeWireMesh(
      [
        gParOut1.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(0.62, 1.0, 0.05),
        gR2Out.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      blackWireMat,
      disposables
    );
    // Main Return: R2 Out → DC (-)
    const wRet = makeWireMesh(
      [
        gR2Out.clone().add(new THREE.Vector3(0, 0.16, 0)),
        new THREE.Vector3(0.42, 1.06, 1.05),
        gDcNeg.clone().add(new THREE.Vector3(0, 0.16, 0)),
      ],
      blackWireMat,
      disposables
    );
    // Voltmeter across parallel nodes (R1 In ↔ R2 Out)
    const wVp = makeWireMesh(
      [
        gR1In.clone().add(new THREE.Vector3(0, 0.22, 0)),
        new THREE.Vector3(-0.2, 2.0, -0.96),
        new THREE.Vector3(1.55, 1.8, -0.92),
        gVoltPos.clone().add(new THREE.Vector3(0, 0.12, 0.08)),
      ],
      redPlasticMat,
      disposables,
      0.02
    );
    const wVn = makeWireMesh(
      [
        gR2Out.clone().add(new THREE.Vector3(0, 0.22, 0)),
        new THREE.Vector3(1.48, 1.28, 0.16),
        gVoltCom.clone().add(new THREE.Vector3(0, 0.12, 0.08)),
      ],
      blackWireMat,
      disposables,
      0.02
    );
    mg.add(
      wInBranch.mesh,
      wInToR2.mesh,
      wOutR1.mesh,
      wOutJoin.mesh,
      wRet.mesh,
      wVp.mesh,
      wVn.mesh
    );
    mg.add(
      makePlug(gParIn2, redPlasticMat, chromeMat, disposables),
      makePlug(gR2In, redPlasticMat, chromeMat, disposables),
      makePlug(gR1Out, darkPlasticMat, chromeMat, disposables),
      makePlug(gParOut1, darkPlasticMat, chromeMat, disposables),
      makePlug(gR2Out, darkPlasticMat, chromeMat, disposables)
    );
    modeCurves.parallel.push(wInBranch.curve, wInToR2.curve, wOutR1.curve, wOutJoin.curve, wRet.curve);
  }

  // =========================================================================
  // 5. ANIMATED CURRENT FLOW DOTS (Luminous beads gliding along active cables)
  // =========================================================================
  const beadGeo = new THREE.SphereGeometry(0.044, 12, 10);
  disposables.push(beadGeo);
  const flowBeads: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(beadGeo, electronMat);
    m.visible = false;
    group.add(m);
    flowBeads.push(m);
  }

  let flowPhase = 0;
  let lastLcdKey = '';
  let lastR1 = -1;
  let lastR2 = -1;
  let knobAngleCurr = 0;
  let r2LiftCurr = 0;

  return {
    group,
    update(state: LabSimState, dt: number) {
      const metrics = calculateOhmCircuit(
        state.ohmVoltageV,
        state.ohmR1Ohm,
        state.ohmR2Ohm,
        state.ohmMode,
        state.ohmPowerOn
      );

      // 1. Toggle mode-specific jumper harness
      modeGroups.single.visible = state.ohmMode === 'single';
      modeGroups.series.visible = state.ohmMode === 'series';
      modeGroups.parallel.visible = state.ohmMode === 'parallel';

      // Gently lift/park R2 capsule in 'single' mode so it's clearly disconnected
      const targetR2Lift = state.ohmMode === 'single' ? 0.24 : 0;
      r2LiftCurr = THREE.MathUtils.damp(r2LiftCurr, targetR2Lift, 8, dt);
      r2Capsule.root.position.y = surfaceY + r2LiftCurr;
      r2Capsule.root.position.x = state.ohmMode === 'single' ? 1.15 : 0.0;

      // 2. Rotate 0–12V rotary knob smoothly
      const targetKnob = (state.ohmVoltageV / 12) * Math.PI * 1.5 - Math.PI * 0.75;
      knobAngleCurr = THREE.MathUtils.damp(knobAngleCurr, -targetKnob, 12, dt);
      voltageKnobGroup.rotation.y = knobAngleCurr;

      // 3. Power switch rocker tilt & glowing indicator LED
      switchRocker.rotation.z = state.ohmPowerOn ? -0.14 : 0.14;
      powerLedMat.color.setHex(state.ohmPowerOn ? 0xef4444 : 0x334155);
      powerLedMat.emissive.setHex(state.ohmPowerOn ? 0xef4444 : 0x000000);
      powerLedMat.emissiveIntensity = state.ohmPowerOn ? 1.35 : 0;

      // 4. Update resistor color bands when R1 or R2 changes
      if (state.ohmR1Ohm !== lastR1) {
        lastR1 = state.ohmR1Ohm;
        const [c1, c2, c3] = getResistorBandHexes(state.ohmR1Ohm);
        r1Capsule.bandMats[0].color.setHex(c1);
        r1Capsule.bandMats[1].color.setHex(c2);
        r1Capsule.bandMats[2].color.setHex(c3);
      }
      if (state.ohmR2Ohm !== lastR2) {
        lastR2 = state.ohmR2Ohm;
        const [c1, c2, c3] = getResistorBandHexes(state.ohmR2Ohm);
        r2Capsule.bandMats[0].color.setHex(c1);
        r2Capsule.bandMats[1].color.setHex(c2);
        r2Capsule.bandMats[2].color.setHex(c3);
      }

      // 5. Update Dual Multimeter LCDs only when readings change
      const lcdKey = `${metrics.totalCurrentMa}|${metrics.voltageV}|${state.ohmPowerOn}|${state.ohmMode}|${metrics.rEqOhm}`;
      if (lcdKey !== lastLcdKey) {
        lastLcdKey = lcdKey;
        const modeTag =
          state.ohmMode === 'series'
            ? 'SERIES (R1+R2)'
            : state.ohmMode === 'parallel'
            ? 'PARALLEL (R1||R2)'
            : 'SINGLE (R1)';
        ammeterLcd.update(metrics.totalCurrentMa, state.ohmPowerOn, `REQ=${metrics.rEqOhm} OHM`);
        voltmeterLcd.update(metrics.voltageV, state.ohmPowerOn, modeTag);
      }

      // 6. Animate current-flow beads along active curves
      const activeCurves = [...sharedCurves, ...modeCurves[state.ohmMode]];
      const flowing = state.ohmPowerOn && metrics.totalCurrentMa > 0.1;
      if (flowing) {
        const speed = 0.22 + Math.min(1.4, metrics.totalCurrentMa / 90);
        flowPhase = (flowPhase + dt * speed) % 1;
        for (let i = 0; i < flowBeads.length; i++) {
          const curve = activeCurves[i % activeCurves.length];
          const offset = (Math.floor(i / activeCurves.length) * 0.5 + flowPhase) % 1;
          flowBeads[i].position.copy(curve.getPointAt(offset));
          flowBeads[i].visible = true;
        }
      } else {
        for (const b of flowBeads) b.visible = false;
      }
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}
