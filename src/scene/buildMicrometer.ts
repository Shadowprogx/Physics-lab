import * as THREE from 'three';
import type { LabSimState } from '../physics/types';
import type { ApparatusRig } from './buildVernier';
import {
  createBrushedMetalBump,
  createMicrometerSleeveTexture,
  createMicrometerThimbleTexture,
} from './textures';

/**
 * Realistic 3D Micrometer Screw Gauge (0-25 mm, Pitch = 0.50 mm, LC = 0.01 mm)
 * Scale mapping: 1 mm = 0.075 world units (25 mm = 1.875 units)
 */
export function buildMicrometerRig(maxAnisotropy: number): ApparatusRig {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const MM = 0.075;

  const bump = createBrushedMetalBump(maxAnisotropy);
  const sleeveTex = createMicrometerSleeveTexture(maxAnisotropy);
  const thimbleTex = createMicrometerThimbleTexture(maxAnisotropy);
  disposables.push(bump, sleeveTex, thimbleTex);

  const enamelFrameMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.45,
    roughness: 0.42,
    clearcoat: 0.5,
    clearcoatRoughness: 0.25,
  });
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.94,
    roughness: 0.16,
    bumpMap: bump,
    bumpScale: 0.006,
  });
  const carbideMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.92,
    roughness: 0.2,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: sleeveTex,
    metalness: 0.55,
    roughness: 0.28,
  });
  const thimbleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: thimbleTex,
    metalness: 0.65,
    roughness: 0.26,
  });
  const brassAccentMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.9,
    roughness: 0.25,
  });
  const copperPlateMat = new THREE.MeshStandardMaterial({
    color: 0xc27042,
    metalness: 0.86,
    roughness: 0.24,
  });
  disposables.push(
    enamelFrameMat,
    chromeMat,
    carbideMat,
    sleeveMat,
    thimbleMat,
    brassAccentMat,
    copperPlateMat
  );

  // Heavy micrometer desktop vice stand
  const standBaseGeo = new THREE.CylinderGeometry(1.15, 1.32, 0.24, 32);
  const standPostGeo = new THREE.BoxGeometry(0.42, 0.95, 0.48);
  disposables.push(standBaseGeo, standPostGeo);
  const standBase = new THREE.Mesh(standBaseGeo, carbideMat);
  standBase.position.set(-0.9, 0.12, 0);
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  group.add(standBase);

  const standPost = new THREE.Mesh(standPostGeo, carbideMat);
  standPost.position.set(-0.9, 0.62, 0);
  standPost.castShadow = true;
  group.add(standPost);

  const microRoot = new THREE.Group();
  microRoot.position.set(0, 1.85, 0);
  group.add(microRoot);

  // 1. Authentic C-Frame using ExtrudeGeometry with outer & inner arc curves
  const frameShape = new THREE.Shape();
  frameShape.moveTo(-2.15, 0.25);
  frameShape.lineTo(-2.45, 0.25);
  frameShape.bezierCurveTo(-3.15, -0.2, -3.05, -2.05, -1.0, -2.05);
  frameShape.bezierCurveTo(0.85, -2.05, 1.15, -0.55, 0.75, 0.25);
  frameShape.lineTo(0.28, 0.25);
  frameShape.bezierCurveTo(0.55, -0.35, 0.35, -1.35, -1.0, -1.35);
  frameShape.bezierCurveTo(-2.2, -1.35, -2.4, -0.25, -2.15, 0.25);

  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  disposables.push(frameGeo);
  const cFrame = new THREE.Mesh(frameGeo, enamelFrameMat);
  cFrame.position.set(0, 0, -0.16);
  cFrame.castShadow = true;
  cFrame.receiveShadow = true;
  microRoot.add(cFrame);

  // Brass label badge on C-frame side
  const badgeGeo = new THREE.BoxGeometry(1.15, 0.28, 0.03);
  disposables.push(badgeGeo);
  const badge = new THREE.Mesh(badgeGeo, brassAccentMat);
  badge.position.set(-1.0, -1.7, 0.21);
  microRoot.add(badge);

  // 2. Fixed Anvil on left side of C-frame (face sits at x = -1.90)
  const anvilX = -1.9;
  const anvilGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.36, 24);
  disposables.push(anvilGeo);
  const anvil = new THREE.Mesh(anvilGeo, chromeMat);
  anvil.rotation.z = Math.PI / 2;
  anvil.position.set(anvilX - 0.18, 0.05, 0);
  anvil.castShadow = true;
  microRoot.add(anvil);

  // 3. Stationary Graduated Sleeve (Main Scale 0..25 mm facing camera +Z)
  const sleeveLen = 2.15;
  const sleeveGeo = new THREE.CylinderGeometry(0.28, 0.28, sleeveLen, 36);
  disposables.push(sleeveGeo);
  const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeve.rotation.z = -Math.PI / 2;
  sleeve.position.set(1.62, 0.05, 0);
  sleeve.castShadow = true;
  microRoot.add(sleeve);

  // Collar + Lock Lever between C-Frame and Sleeve
  const collarGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.34, 28);
  const lockLeverGeo = new THREE.BoxGeometry(0.12, 0.56, 0.1);
  disposables.push(collarGeo, lockLeverGeo);
  const collar = new THREE.Mesh(collarGeo, chromeMat);
  collar.rotation.z = Math.PI / 2;
  collar.position.set(0.45, 0.05, 0);
  microRoot.add(collar);

  const lockLever = new THREE.Mesh(lockLeverGeo, brassAccentMat);
  lockLever.position.set(0.45, 0.38, 0.18);
  microRoot.add(lockLever);

  // 4. Movable Spindle + Rotating Thimble + Ratchet Knob Group
  const spindleGeo = new THREE.CylinderGeometry(0.15, 0.15, 2.35, 24);
  disposables.push(spindleGeo);
  const spindle = new THREE.Mesh(spindleGeo, chromeMat);
  spindle.rotation.z = Math.PI / 2;
  spindle.castShadow = true;
  microRoot.add(spindle);

  const thimbleAssembly = new THREE.Group();
  thimbleAssembly.position.set(0.84, 0.05, 0);
  microRoot.add(thimbleAssembly);

  // Beveled front cone of thimble (faces left over the sleeve markings)
  const bevelGeo = new THREE.CylinderGeometry(0.36, 0.295, 0.38, 36);
  disposables.push(bevelGeo);
  const thimbleBevel = new THREE.Mesh(bevelGeo, chromeMat);
  thimbleBevel.rotation.z = -Math.PI / 2;
  thimbleBevel.position.set(0.19, 0, 0);
  thimbleBevel.castShadow = true;
  thimbleAssembly.add(thimbleBevel);

  // Main rotating Thimble Barrel with 0..50 markings
  const thimbleBarrelGeo = new THREE.CylinderGeometry(0.365, 0.365, 1.55, 36);
  disposables.push(thimbleBarrelGeo);
  const thimbleBarrel = new THREE.Mesh(thimbleBarrelGeo, thimbleMat);
  thimbleBarrel.rotation.z = -Math.PI / 2;
  thimbleBarrel.position.set(1.15, 0, 0);
  thimbleBarrel.castShadow = true;
  thimbleAssembly.add(thimbleBarrel);

  // End Cap + Ratchet Knob (friction clutch)
  const ratchetNeckGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.22, 24);
  const ratchetKnobGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.56, 24);
  disposables.push(ratchetNeckGeo, ratchetKnobGeo);

  const ratchetNeck = new THREE.Mesh(ratchetNeckGeo, carbideMat);
  ratchetNeck.rotation.z = Math.PI / 2;
  ratchetNeck.position.set(2.02, 0, 0);
  thimbleAssembly.add(ratchetNeck);

  const ratchetKnob = new THREE.Mesh(ratchetKnobGeo, brassAccentMat);
  ratchetKnob.rotation.z = Math.PI / 2;
  ratchetKnob.position.set(2.38, 0, 0);
  ratchetKnob.castShadow = true;
  thimbleAssembly.add(ratchetKnob);

  // 5. Samples held between Anvil (x = -1.90) and Spindle (x = -1.90 + mm*MM)
  const wireGeo = new THREE.CylinderGeometry(0.5, 0.5, 2.2, 24);
  const plateGeo = new THREE.BoxGeometry(1, 1.35, 1.1);
  const ballGeo = new THREE.SphereGeometry(0.5, 28, 20);
  disposables.push(wireGeo, plateGeo, ballGeo);

  const wireMesh = new THREE.Mesh(wireGeo, carbideMat);
  wireMesh.castShadow = true;
  microRoot.add(wireMesh);

  const plateMesh = new THREE.Mesh(plateGeo, copperPlateMat);
  plateMesh.castShadow = true;
  microRoot.add(plateMesh);

  const ballMesh = new THREE.Mesh(ballGeo, chromeMat);
  ballMesh.castShadow = true;
  microRoot.add(ballMesh);

  let currentMm = 7.72;

  return {
    group,
    update(state, dt) {
      currentMm = THREE.MathUtils.damp(currentMm, state.micrometerMm, 9, dt);
      const travel = currentMm * MM;

      // Spindle left face sits exactly at anvilX + travel
      spindle.position.set(anvilX + travel + 1.175, 0.05, 0);

      // Thimble slides right along sleeve and spins 2*PI per 0.50 mm!
      thimbleAssembly.position.x = 0.72 + travel;
      thimbleAssembly.rotation.x = -(currentMm / 0.5) * Math.PI * 2;

      // Lock lever rotates when locked
      const targetLockZ = state.micrometerLocked ? -0.55 : 0.15;
      lockLever.rotation.z = THREE.MathUtils.damp(lockLever.rotation.z, targetLockZ, 12, dt);

      // Update clamped sample geometry
      wireMesh.visible = state.micrometerSample === 'wire';
      plateMesh.visible = state.micrometerSample === 'plate';
      ballMesh.visible = state.micrometerSample === 'ball';

      const gap = Math.max(0.03, travel);
      const midX = anvilX + gap / 2;

      if (state.micrometerSample === 'wire') {
        const dia = Math.max(0.04, gap);
        wireMesh.scale.set(dia, 1, dia);
        wireMesh.position.set(midX, 0.05, 0);
      } else if (state.micrometerSample === 'plate') {
        plateMesh.scale.set(Math.max(0.03, gap), 1, 1);
        plateMesh.position.set(midX, -0.1, 0);
      } else if (state.micrometerSample === 'ball') {
        const dia = Math.max(0.06, gap);
        ballMesh.scale.set(dia, dia, dia);
        ballMesh.position.set(midX, 0.05, 0);
      }
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}
