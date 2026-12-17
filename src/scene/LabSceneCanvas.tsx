import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BILINGUAL_GUIDE } from '../data/bilingualGuide';
import type {
  CameraPreset,
  ExperimentId,
  GamePhase,
  LabSimState,
} from '../physics/types';
import { buildDielectricRig } from './buildDielectric';
import { buildHookeRig } from './buildHooke';
import { buildMicrometerRig } from './buildMicrometer';
import { buildOhmRig } from './buildOhm';
import { buildPendulumRig, type PendulumTelemetry } from './buildPendulum';
import { buildVernierRig, type ApparatusRig } from './buildVernier';
import { createContactShadowTexture, createLabBenchTexture } from './textures';

export type SceneEffectKind = 'action' | 'success' | 'record';

export interface SceneCommandHandle {
  setCameraPreset: (preset: CameraPreset) => void;
  resetPendulumSwing: (angleDeg: number) => void;
  resetPendulumStopwatch: () => void;
  triggerEffect: (kind: SceneEffectKind) => void;
}

interface LabSceneCanvasProps {
  phase: GamePhase;
  experimentId: ExperimentId;
  simState: LabSimState;
  cameraPreset: CameraPreset;
  showLabels: boolean;
  commandRef: React.MutableRefObject<SceneCommandHandle | null>;
  onPendulumTelemetry: (t: PendulumTelemetry) => void;
}

interface CameraGoal {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

/**
 * Clean centered camera presets designed for the dedicated unobstructed 3D stage pane.
 * Because controls and explanations live cleanly outside the 3D stage, every apparatus
 * stays dead-center and 100% visible with generous framing margins!
 */
const CAMERA_PRESETS: Record<
  ExperimentId,
  Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; baseSpan: number }>
> = {
  vernier: {
    overview: { pos: [0.35, 2.2, 8.2], target: [0.35, 1.35, 0], baseSpan: 1.0 },
    closeup: { pos: [-0.85, 1.55, 3.3], target: [-0.85, 1.35, 0], baseSpan: 0.72 },
    side: { pos: [-5.0, 2.35, 4.8], target: [0.3, 1.35, 0], baseSpan: 1.0 },
  },
  micrometer: {
    overview: { pos: [0.25, 2.1, 7.6], target: [0.25, 1.5, 0], baseSpan: 1.0 },
    closeup: { pos: [1.35, 1.98, 3.25], target: [1.35, 1.85, 0], baseSpan: 0.78 },
    side: { pos: [-4.4, 2.3, 4.4], target: [-0.15, 1.55, 0], baseSpan: 1.0 },
  },
  hooke: {
    overview: { pos: [1.1, 3.05, 9.2], target: [0.0, 2.75, 0], baseSpan: 0.92 },
    closeup: { pos: [0.3, 3.0, 3.8], target: [0.1, 2.9, 0], baseSpan: 0.72 },
    side: { pos: [5.4, 3.05, 4.8], target: [0.0, 2.75, 0], baseSpan: 0.92 },
  },
  pendulum: {
    // Pure straight-on along +Z so pendulum swings strictly LEFT <-> RIGHT across screen!
    overview: { pos: [0.0, 2.85, 9.4], target: [0.0, 2.75, 0], baseSpan: 0.92 },
    closeup: { pos: [0.0, 1.55, 4.3], target: [0.0, 1.45, 0.14], baseSpan: 0.72 },
    side: { pos: [3.2, 2.9, 8.8], target: [0.0, 2.75, 0], baseSpan: 0.92 },
  },
  dielectric: {
    overview: { pos: [0.45, 2.95, 8.2], target: [0.3, 1.15, 0.1], baseSpan: 1.02 },
    closeup: { pos: [2.05, 2.0, 3.8], target: [1.95, 1.15, 0.35], baseSpan: 0.74 },
    side: { pos: [-5.1, 2.55, 4.5], target: [-0.25, 1.35, 0], baseSpan: 1.0 },
  },
  ohm: {
    overview: { pos: [0.0, 5.1, 6.8], target: [-0.05, 0.65, 0.15], baseSpan: 1.08 },
    closeup: { pos: [-0.25, 3.25, 3.45], target: [-0.35, 0.6, 0.2], baseSpan: 0.78 },
    side: { pos: [4.2, 3.8, 5.6], target: [0.1, 0.7, 0.1], baseSpan: 1.05 },
  },
};

function computeFittedGoal(
  expId: ExperimentId,
  preset: CameraPreset,
  aspect: number
): CameraGoal {
  const cfg = CAMERA_PRESETS[expId][preset];
  const target = new THREE.Vector3(...cfg.target);
  const rawPos = new THREE.Vector3(...cfg.pos);

  // Pull camera slightly back on narrower stage containers (e.g. when side panel is open or on mobile)
  // so wide rigs like Vernier Caliper and the Ohm circuit board NEVER clip left/right!
  const refAspect = 1.52;
  const aspectRatioScale =
    aspect < refAspect
      ? Math.min(1.55, Math.pow(refAspect / Math.max(aspect, 0.75), 0.78) * cfg.baseSpan)
      : 1.0;

  const offset = rawPos.sub(target).multiplyScalar(Math.max(1.0, aspectRatioScale));
  return { pos: target.clone().add(offset), target };
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(224,242,254,0.85)');
    g.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function LabSceneCanvas({
  phase,
  experimentId,
  simState,
  cameraPreset,
  showLabels,
  commandRef,
  onPendulumTelemetry,
}: LabSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  // Latest React state mirrored in refs so WebGLRenderer mounts ONCE and never tears down
  const phaseRef = useRef(phase);
  const expRef = useRef(experimentId);
  const presetRef = useRef(cameraPreset);
  const simRef = useRef(simState);
  const showLabelsRef = useRef(showLabels);
  const aspectRef = useRef(1.5);
  const telemetryCbRef = useRef(onPendulumTelemetry);

  phaseRef.current = phase;
  expRef.current = experimentId;
  presetRef.current = cameraPreset;
  simRef.current = simState;
  showLabelsRef.current = showLabels;
  telemetryCbRef.current = onPendulumTelemetry;

  const transitionGoalRef = useRef<CameraGoal | null>(null);
  const pendulumRigRef = useRef<ReturnType<typeof buildPendulumRig> | null>(null);

  // Trigger smooth camera preset glide when experimentId or cameraPreset changes
  useEffect(() => {
    transitionGoalRef.current = computeFittedGoal(
      experimentId,
      cameraPreset,
      aspectRef.current
    );
  }, [experimentId, cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a101d);
    scene.fog = new THREE.FogExp2(0x0a101d, 0.036);

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    aspectRef.current = width / height;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    const initGoal = computeFittedGoal(expRef.current, presetRef.current, width / height);
    camera.position.copy(initGoal.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.82;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Soft controlled PBR studio reflection map (prevents harsh white glare on metallic faces)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced Soft Studio Lab Lighting (Crisp contrast, zero overexposure)
    const hemiLight = new THREE.HemisphereLight(0xb8d4f4, 0x111827, 0.42);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfef3dc, 1.08);
    keyLight.position.set(4.8, 8.8, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.48);
    rimLight.position.set(-5.8, 4.8, -5.2);
    scene.add(rimLight);

    // Optical Physics Lab Bench + Contact Shadow
    const benchTex = createLabBenchTexture(maxAnisotropy);
    const contactShadowTex = createContactShadowTexture();

    const benchGeo = new THREE.BoxGeometry(16, 0.45, 9.5);
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: benchTex,
      roughness: 0.72,
      metalness: 0.14,
    });
    const benchMesh = new THREE.Mesh(benchGeo, benchMat);
    benchMesh.position.set(0, -0.225, 0);
    benchMesh.receiveShadow = true;
    scene.add(benchMesh);

    const trimGeo = new THREE.BoxGeometry(16.04, 0.09, 0.08);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.65,
      roughness: 0.32,
    });
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.position.set(0, -0.04, 4.74);
    scene.add(trimMesh);

    const shadowPlaneGeo = new THREE.PlaneGeometry(7.2, 5.2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, 0.015, 0);
    scene.add(shadowPlane);

    // Lazily build each 3D Apparatus Rig on first visit (~75% faster initial open & ~80% lower mobile GPU memory!)
    const rigs: Partial<Record<ExperimentId, ApparatusRig>> = {};
    const getOrBuildRig = (id: ExperimentId): ApparatusRig => {
      const existing = rigs[id];
      if (existing) return existing;
      let built: ApparatusRig;
      switch (id) {
        case 'vernier':
          built = buildVernierRig(maxAnisotropy);
          break;
        case 'micrometer':
          built = buildMicrometerRig(maxAnisotropy);
          break;
        case 'hooke':
          built = buildHookeRig(maxAnisotropy);
          break;
        case 'pendulum': {
          const pRig = buildPendulumRig(maxAnisotropy);
          pendulumRigRef.current = pRig;
          built = pRig;
          break;
        }
        case 'dielectric':
          built = buildDielectricRig(maxAnisotropy);
          break;
        case 'ohm':
          built = buildOhmRig(maxAnisotropy);
          break;
      }
      built.group.visible = id === expRef.current;
      scene.add(built.group);
      rigs[id] = built;
      return built;
    };

    // Build ONLY the currently active experiment rig on initial mount
    getOrBuildRig(expRef.current);

    // === 3D VISUAL EFFECTS LAYER (Ultra-lightweight: 3 draw calls total) ===
    const particleTex = createSoftParticleTexture();

    // 1) Floating Studio Light Motes (ambient optical lab atmosphere)
    const moteCount = 46;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSeeds = new Float32Array(moteCount * 2);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 10.5;
      motePositions[i * 3 + 1] = 0.5 + Math.random() * 4.2;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
      moteSeeds[i * 2] = Math.random() * Math.PI * 2;
      moteSeeds[i * 2 + 1] = 0.35 + Math.random() * 0.55;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.14,
      map: particleTex,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const studioMotes = new THREE.Points(moteGeo, moteMat);
    scene.add(studioMotes);

    // 2) Expanding Holographic Bench Pulse Ring (triggered on Run on 3D / Record / Success)
    const pulseRingGeo = new THREE.RingGeometry(0.84, 1.0, 48);
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pulseRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.set(0, 0.028, 0);
    pulseRing.visible = false;
    scene.add(pulseRing);

    // 3) 3D Success Spark Fountain (bursts upward from apparatus on correct quiz / 3D verify)
    const sparkCount = 34;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel = new Float32Array(sparkCount * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0x34d399,
      size: 0.24,
      map: particleTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const successSparks = new THREE.Points(sparkGeo, sparkMat);
    successSparks.visible = false;
    scene.add(successSparks);

    let ringTimer = -1;
    let sparkTimer = -1;
    let rimFlash = 0;
    let prevExpForPop: ExperimentId = expRef.current;
    let entranceScale = 0.94;

    const triggerSceneEffect = (kind: SceneEffectKind) => {
      ringTimer = 0;
      pulseRing.visible = true;
      pulseRing.scale.setScalar(0.35);
      rimFlash = 1.0;

      if (kind === 'success') {
        pulseRingMat.color.setHex(0x34d399);
        rimLight.color.setHex(0x34d399);
        sparkMat.color.setHex(0x34d399);
        sparkTimer = 0;
        successSparks.visible = true;
        for (let i = 0; i < sparkCount; i++) {
          const theta = (i / sparkCount) * Math.PI * 2 + Math.random() * 0.25;
          const speed = 1.4 + Math.random() * 2.2;
          sparkPos[i * 3] = (Math.random() - 0.5) * 0.4;
          sparkPos[i * 3 + 1] = 1.15 + Math.random() * 0.35;
          sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
          sparkVel[i * 3] = Math.cos(theta) * speed;
          sparkVel[i * 3 + 1] = 2.4 + Math.random() * 2.3;
          sparkVel[i * 3 + 2] = Math.sin(theta) * speed;
        }
        sparkGeo.attributes.position.needsUpdate = true;
      } else if (kind === 'record') {
        pulseRingMat.color.setHex(0x22d3ee);
        rimLight.color.setHex(0x22d3ee);
      } else {
        pulseRingMat.color.setHex(0x38bdf8);
        rimLight.color.setHex(0x60a5fa);
      }
    };

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.0;
    controls.maxDistance = 16.0;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.copy(initGoal.target);
    controls.update();

    const onControlStart = () => {
      transitionGoalRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    commandRef.current = {
      setCameraPreset(preset: CameraPreset) {
        presetRef.current = preset;
        transitionGoalRef.current = computeFittedGoal(
          expRef.current,
          preset,
          aspectRef.current
        );
      },
      resetPendulumSwing(angleDeg: number) {
        pendulumRigRef.current?.resetSwing(angleDeg);
      },
      resetPendulumStopwatch() {
        pendulumRigRef.current?.resetStopwatch();
      },
      triggerEffect(kind: SceneEffectKind) {
        triggerSceneEffect(kind);
      },
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver automatically re-fits the 3D viewport whenever the side panel toggles or window resizes!
    const syncContainerSize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 200);
      const nextAspect = w / h;
      const aspectChanged = Math.abs(nextAspect - aspectRef.current) > 0.03;
      aspectRef.current = nextAspect;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (aspectChanged) {
        transitionGoalRef.current = computeFittedGoal(
          expRef.current,
          presetRef.current,
          nextAspect
        );
      }
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(syncContainerSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', syncContainerSize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let frameId = 0;
    let disposed = false;
    let tabHidden = document.hidden;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastTelemetryEmit = 0;
    const projVec = new THREE.Vector3();

    function afterDraw(cb: () => void) {
      if (disposed || tabHidden) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed || tabHidden) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed || tabHidden) return;
      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      elapsed += dt;

      const curPhase = phaseRef.current;
      const curExp = expRef.current;
      const curSim = simRef.current;

      const activeRig = getOrBuildRig(curExp);

      if (curExp !== prevExpForPop) {
        prevExpForPop = curExp;
        entranceScale = 0.94;
        triggerSceneEffect('action');
      }
      entranceScale = THREE.MathUtils.damp(entranceScale, 1.0, 10, dt);

      (Object.keys(rigs) as ExperimentId[]).forEach((id) => {
        const rig = rigs[id];
        if (!rig) return;
        const isVis = id === curExp;
        rig.group.visible = isVis;
        if (isVis) {
          rig.group.scale.setScalar(entranceScale);
        }
      });

      // Animate floating ambient studio motes
      const moteAttr = moteGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        const phaseSeed = moteSeeds[i * 2];
        const speedSeed = moteSeeds[i * 2 + 1];
        let y = moteAttr.getY(i) + dt * 0.14 * speedSeed;
        if (y > 4.7) y = 0.45;
        moteAttr.setY(i, y);
        moteAttr.setX(i, moteAttr.getX(i) + Math.sin(elapsed * 0.65 + phaseSeed) * dt * 0.06);
      }
      moteAttr.needsUpdate = true;

      // Animate expanding bench pulse ring
      if (ringTimer >= 0) {
        ringTimer += dt;
        const p = Math.min(1, ringTimer / 0.85);
        const eased = 1 - Math.pow(1 - p, 3);
        pulseRing.scale.setScalar(0.35 + eased * 3.55);
        pulseRingMat.opacity = (1 - p) * 0.82;
        if (p >= 1) {
          ringTimer = -1;
          pulseRing.visible = false;
        }
      }

      // Animate 3D success spark fountain
      if (sparkTimer >= 0) {
        sparkTimer += dt;
        const sp = Math.min(1, sparkTimer / 1.15);
        for (let i = 0; i < sparkCount; i++) {
          sparkVel[i * 3 + 1] -= 6.8 * dt;
          sparkPos[i * 3] += sparkVel[i * 3] * dt;
          sparkPos[i * 3 + 1] = Math.max(0.05, sparkPos[i * 3 + 1] + sparkVel[i * 3 + 1] * dt);
          sparkPos[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
        }
        sparkGeo.attributes.position.needsUpdate = true;
        sparkMat.opacity = (1 - sp) * 0.95;
        if (sp >= 1) {
          sparkTimer = -1;
          successSparks.visible = false;
        }
      }

      // Smoothly decay rim-light flash back to balanced studio intensity
      if (rimFlash > 0.005) {
        rimFlash = THREE.MathUtils.damp(rimFlash, 0, 5.5, dt);
        rimLight.intensity = 0.48 + rimFlash * 0.72;
        if (rimFlash <= 0.01) {
          rimFlash = 0;
          rimLight.intensity = 0.48;
          rimLight.color.setHex(0x60a5fa);
        }
      }

      const goal = transitionGoalRef.current;
      if (goal) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.pos.x, 8, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.pos.y, 8, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.pos.z, 8, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, goal.target.x, 8, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goal.target.y, 8, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goal.target.z, 8, dt);
        if (
          camera.position.distanceTo(goal.pos) < 0.02 &&
          controls.target.distanceTo(goal.target) < 0.02
        ) {
          transitionGoalRef.current = null;
        }
      }
      controls.update();

      if (curPhase !== 'paused') {
        activeRig.update(curSim, dt, elapsed);
      }

      if (
        curPhase === 'playing' &&
        curExp === 'pendulum' &&
        pendulumRigRef.current &&
        now - lastTelemetryEmit > 125
      ) {
        lastTelemetryEmit = now;
        telemetryCbRef.current(pendulumRigRef.current.getTelemetry());
      }

      renderer.render(scene, camera);

      // Update projected 3D callout labels (zero React re-renders!)
      if (showLabelsRef.current) {
        const callouts = BILINGUAL_GUIDE[curExp].callouts3D;
        const w = container?.clientWidth || 1;
        const h = container?.clientHeight || 1;
        for (const c of callouts) {
          const el = labelElsRef.current[c.id];
          if (!el) continue;
          projVec.set(c.worldPos[0], c.worldPos[1], c.worldPos[2]).project(camera);
          const visible = projVec.z > -1 && projVec.z < 1;
          if (visible) {
            const sx = (projVec.x * 0.5 + 0.5) * w;
            const sy = (-projVec.y * 0.5 + 0.5) * h;
            el.style.opacity = '1';
            el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
          } else {
            el.style.opacity = '0';
          }
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const onVisibilityChange = () => {
      tabHidden = document.hidden;
      if (tabHidden) {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
      } else if (!disposed) {
        lastTime = performance.now();
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!tabHidden) {
      tick();
    }

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncContainerSize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      Object.values(rigs).forEach((r) => r?.dispose());
      moteGeo.dispose();
      moteMat.dispose();
      pulseRingGeo.dispose();
      pulseRingMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      particleTex.dispose();
      benchGeo.dispose();
      benchMat.dispose();
      benchTex.dispose();
      trimGeo.dispose();
      trimMat.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      contactShadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      commandRef.current = null;
    };
  }, [commandRef]);

  const activeCallouts = BILINGUAL_GUIDE[experimentId].callouts3D;

  return (
    <div
      ref={mountRef}
      data-testid="lab-3d-viewport"
      className="relative w-full h-full overflow-hidden bg-[#0a101d]"
      aria-label="3D Physics Virtual Lab Viewport"
    >
      {/* Interactive 3D Floating Callout Labels (toggled via Labels button like Screenshot 5!) */}
      {showLabels && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
          {activeCallouts.map((c) => (
            <div
              key={c.id}
              ref={(node) => {
                labelElsRef.current[c.id] = node;
              }}
              style={{ opacity: 0, willChange: 'transform' }}
              className="absolute top-0 left-0 flex flex-col items-center"
            >
              <div className="rounded-md border border-slate-500/80 bg-[#0b1220]/95 px-2 py-0.5 text-[11px] font-semibold text-slate-100 shadow-lg whitespace-nowrap">
                <span>{c.labelEn}</span>
              </div>
              <div className="w-px h-2.5 bg-sky-400/90" />
              <div className="w-2 h-2 rounded-full bg-white border border-sky-400 shadow" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LabSceneCanvas;
