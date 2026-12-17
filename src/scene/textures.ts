import * as THREE from 'three';

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createBrushedMetalBump(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 115 + Math.floor(Math.sin(y * 1.7) * 14 + (Math.random() - 0.5) * 24);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLabBenchTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Matte dark engineering slate bench top
  ctx.fillStyle = '#161f2e';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle surface grain
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const alpha = Math.random() * 0.035;
    ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Optical bench precision 5cm grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Major 16cm accents + optical bench mounting holes
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  for (let x = 64; x < 512; x += 128) {
    for (let y = 64; y < 512; y += 128) {
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  return finalizeColorTexture(canvas, maxAnisotropy, [4, 4]);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.68)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.28)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates high-contrast Vernier Caliper Main Scale (0..160 mm) texture
 */
export function createVernierMainScaleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#d8dee6');
  grad.addColorStop(0.5, '#eef2f6');
  grad.addColorStop(1, '#c7d0dc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal brushed lines
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.06)';
  for (let y = 0; y < 256; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(2048, y);
    ctx.stroke();
  }

  const startX = 240;
  const pxPerMm = 11.45; // 160 mm -> 1832 px (matches 3D world MM = 0.04 across 7.16 units)

  // Bottom metric scale (mm and cm)
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';

  for (let mm = 0; mm <= 155; mm++) {
    const x = startX + mm * pxPerMm;
    if (x > 2020) break;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0;
    const len = isCm ? 74 : isHalf ? 54 : 36;
    ctx.lineWidth = isCm ? 3.2 : isHalf ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(x, 256);
    ctx.lineTo(x, 256 - len);
    ctx.stroke();

    if (isCm) {
      ctx.fillText(String(mm / 10), x, 170);
    }
  }

  // Top imperial decorative inch scale
  const pxPerInch = pxPerMm * 25.4;
  ctx.font = '600 24px "JetBrains Mono", monospace';
  for (let sixteenth = 0; sixteenth <= 96; sixteenth++) {
    const x = startX + (sixteenth / 16) * pxPerInch;
    if (x > 2000) break;
    const isInch = sixteenth % 16 === 0;
    const isHalf = sixteenth % 8 === 0;
    const isQuarter = sixteenth % 4 === 0;
    const len = isInch ? 54 : isHalf ? 40 : isQuarter ? 30 : 20;
    ctx.lineWidth = isInch ? 2.8 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, len);
    ctx.stroke();
    if (isInch) {
      ctx.fillText(String(sixteenth / 16), x, 80);
    }
  }

  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'left';
  ctx.fillText('INOX 0.05mm', 20, 134);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

/**
 * Generates Vernier Sliding Scale (20 divisions across 39 mm -> 0.05 mm least count)
 */
export function createVernierSliderTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#e2e8f0');
  grad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  const startX = 48;
  const totalWidth = 380;
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';

  for (let i = 0; i <= 20; i++) {
    const x = startX + (i / 20) * totalWidth;
    const isMajor = i % 2 === 0;
    ctx.lineWidth = i === 0 ? 4 : isMajor ? 2.8 : 1.8;
    ctx.strokeStyle = i === 0 ? '#dc2626' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, isMajor ? 58 : 38);
    ctx.stroke();
    if (isMajor) {
      ctx.fillStyle = i === 0 ? '#dc2626' : '#0f172a';
      ctx.fillText(String(i / 2), x, 88);
    }
  }

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('0.05mm', 498, 114);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

/**
 * Micrometer cylindrical Sleeve texture:
 * On Three.js CylinderGeometry (rotated Z = -PI/2), V runs along cylinder axis (+X),
 * and U wraps around circumference! Draw datum line along Y (V) at front-facing U=0.25.
 */
export function createMicrometerSleeveTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dde3ea';
  ctx.fillRect(0, 0, 512, 1024);

  // Draw two identical front/back datum bands at x=128 and x=384 so it's always crisp facing camera
  const datumXList = [128, 384];
  const startY = 890; // 0 mm near left (bottom of cylinder -> left after -PI/2 Z rotation)
  const pxPerMm = 32; // 25 mm = 800 px

  for (const datumX of datumXList) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(datumX, 60);
    ctx.lineTo(datumX, 950);
    ctx.stroke();

    for (let mm = 0; mm <= 25; mm++) {
      const y = startY - mm * pxPerMm;
      const isFive = mm % 5 === 0;
      ctx.lineWidth = isFive ? 4 : 2.5;
      ctx.strokeStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(datumX, y);
      ctx.lineTo(datumX + (isFive ? 54 : 34), y);
      ctx.stroke();

      if (isFive) {
        ctx.save();
        ctx.translate(datumX + 74, y);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(mm), 0, 0);
        ctx.restore();
      }

      if (mm < 25) {
        const halfY = y - pxPerMm * 0.5;
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(datumX, halfY);
        ctx.lineTo(datumX - 36, halfY);
        ctx.stroke();
      }
    }
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

/**
 * Micrometer rotating Thimble cylinder texture (0..50 wrapped around circumference U!)
 */
export function createMicrometerThimbleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d3dbe4';
  ctx.fillRect(0, 0, 1024, 512);

  // Knurled metallic grip band on the upper half of V (right side of thimble after Z=-PI/2 rotation)
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 1024, 240);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.lineWidth = 2;
  for (let x = -256; x < 1280; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 240, 240);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 240, 0);
    ctx.lineTo(x, 240);
    ctx.stroke();
  }

  // 50 divisions wrapped cleanly around circumference (X = U) near the left bevel (bottom of canvas V)
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  for (let d = 0; d < 50; d++) {
    const x = (d / 50) * 1024;
    const isFive = d % 5 === 0;
    ctx.lineWidth = isFive ? 4 : 2.2;
    ctx.beginPath();
    ctx.moveTo(x, 512);
    ctx.lineTo(x, isFive ? 395 : 438);
    ctx.stroke();
    if (isFive) {
      ctx.save();
      ctx.translate(x, 355);
      ctx.rotate(-Math.PI / 2);
      ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(d).padStart(2, '0'), 0, 0);
      ctx.restore();
    }
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

/**
 * Vertical ruler texture for Hooke's Law (0..30 cm) or Pendulum (0..100 cm)
 */
export function createRulerTexture(
  maxCm: number,
  maxAnisotropy: number,
  bgHex = '#f1f5f9'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 1024);

  const padY = 42;
  const usableH = 1024 - padY * 2;
  const stepCm = maxCm > 40 ? 1 : 0.2;
  const totalSteps = Math.round(maxCm / stepCm);

  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= totalSteps; i++) {
    const cm = i * stepCm;
    const y = padY + (cm / maxCm) * usableH;
    const isMajor = maxCm > 40 ? cm % 10 === 0 : Math.abs(cm - Math.round(cm)) < 1e-4;
    const isMid = maxCm > 40 ? cm % 5 === 0 : Math.abs((cm * 2) - Math.round(cm * 2)) < 1e-4;
    const w = isMajor ? 92 : isMid ? 62 : 36;
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();

    if (isMajor && (maxCm <= 40 ? Math.round(cm) % 2 === 0 : true)) {
      ctx.fillText(`${Math.round(cm)}`, 108, y);
    }
  }

  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.fillText('cm', 180, 30);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

/**
 * Live Digital Multimeter LCD canvas controller (for Experiment 04)
 */
export interface MultimeterLcdController {
  texture: THREE.CanvasTexture;
  update: (capacitanceNf: number, materialLabel: string, inserted: boolean) => void;
  dispose: () => void;
}

export function createMultimeterLcd(maxAnisotropy: number): MultimeterLcdController {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const texture = finalizeColorTexture(canvas, maxAnisotropy);

  const update = (capacitanceNf: number, materialLabel: string, inserted: boolean) => {
    // Classic backlit olive-green lab multimeter LCD
    ctx.fillStyle = '#9db89b';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#3f5340';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 240);

    // Top mode strip
    ctx.fillStyle = '#1b2b1d';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('AUTO   CAPACITANCE', 28, 48);
    ctx.textAlign = 'right';
    ctx.fillText(inserted ? 'DIELECTRIC IN' : 'AIR (C0)', 484, 48);

    // Primary large digital readout
    const usePf = capacitanceNf < 0.1;
    const displayVal = usePf
      ? (capacitanceNf * 1000).toFixed(1)
      : capacitanceNf.toFixed(3);
    const unit = usePf ? 'pF' : 'nF';

    ctx.font = 'bold 92px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0f1f12';
    ctx.fillText(displayVal, 395, 162);

    ctx.font = 'bold 46px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(unit, 410, 162);

    // Bottom bar graph + material name
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillStyle = '#1f3321';
    ctx.textAlign = 'left';
    ctx.fillText(`SAMPLE: ${materialLabel.toUpperCase()}`, 28, 222);

    // LCD signal bars
    const bars = Math.min(18, Math.max(2, Math.round(capacitanceNf * 18)));
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i < bars ? '#132616' : 'rgba(19, 38, 22, 0.16)';
      ctx.fillRect(28 + i * 25, 182, 18, 14);
    }

    texture.needsUpdate = true;
  };

  update(0.668, 'GLASS', true);

  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  };
}

/**
 * Generates high-resolution glossy blue university plug-in circuit board texture
 * matching the 4x3 white 9-hole socket matrix and front 0-12V/2A DC supply strip.
 */
export function createBlueCircuitBoardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Rich glossy cobalt/royal blue board top
  const grad = ctx.createLinearGradient(0, 0, 1024, 768);
  grad.addColorStop(0, '#186ec8');
  grad.addColorStop(0.5, '#135eb0');
  grad.addColorStop(1, '#0e4d94');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 768);

  // Subtle metallic white outer silkscreen border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 976, 720);

  // Top header text
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PHYSICS LAB · CIRCUIT TRAINER BOARD', 48, 62);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('OHM · SERIES · PARALLEL', 974, 62);

  // 4 columns x 3 rows of iconic white rounded-square 9-hole socket pads
  const cols = 4;
  const rows = 3;
  const startX = 110;
  const startY = 112;
  const stepX = 225;
  const stepY = 165;
  const padSize = 132;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = startX + c * stepX + padSize / 2;
      const cy = startY + r * stepY + padSize / 2;
      const x0 = cx - padSize / 2;
      const y0 = cy - padSize / 2;

      // White rounded square matrix module
      ctx.fillStyle = '#f1f5f9';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x0, y0, padSize, padSize, 16);
      ctx.fill();
      ctx.stroke();

      // Internal conductive node silkscreen traces linking the 9 holes
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 5;
      const offsets = [-36, 0, 36];
      ctx.beginPath();
      ctx.moveTo(cx - 36, cy);
      ctx.lineTo(cx + 36, cy);
      ctx.moveTo(cx, cy - 36);
      ctx.lineTo(cx, cy + 36);
      ctx.strokeRect(cx - 36, cy - 36, 72, 72);
      ctx.stroke();

      // 9 banana socket holes in 3x3 pattern
      for (const ox of offsets) {
        for (const oy of offsets) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(cx + ox, cy + oy, 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }
  }

  // Bottom control strip divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 610);
  ctx.lineTo(982, 610);
  ctx.stroke();

  // Labels matching the university board in the reference photo
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FUSE', 150, 728);
  ctx.fillText('0 - 12V / 2A', 355, 728);
  ctx.fillText('DC OUT', 580, 728);
  ctx.fillText('AC POWER', 835, 728);

  // Polarity markers for DC jacks
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.fillStyle = '#fca5a5';
  ctx.fillText('+', 625, 652);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('−', 535, 652);

  // Dial tick arc around 0-12V knob location
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 12; i++) {
    const a = (Math.PI * 0.75) + (i / 12) * (Math.PI * 1.5);
    const r1 = 44;
    const r2 = i % 2 === 0 ? 55 : 49;
    ctx.beginPath();
    ctx.moveTo(355 + Math.cos(a) * r1, 668 + Math.sin(a) * r1);
    ctx.lineTo(355 + Math.cos(a) * r2, 668 + Math.sin(a) * r2);
    ctx.stroke();
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export interface DualMeterLcdController {
  texture: THREE.CanvasTexture;
  update: (value: number, powerOn: boolean, subLabel: string) => void;
  dispose: () => void;
}

/**
 * Live Digital Multimeter LCD for Experiment 05 (Ammeter in mA or Voltmeter in V)
 */
export function createDualMeterLcd(
  maxAnisotropy: number,
  meterKind: 'ammeter' | 'voltmeter'
): DualMeterLcdController {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const texture = finalizeColorTexture(canvas, maxAnisotropy);

  const isAmmeter = meterKind === 'ammeter';

  const update = (value: number, powerOn: boolean, subLabel: string) => {
    ctx.fillStyle = powerOn ? '#9cb99a' : '#738275';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#384b39';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 240);

    ctx.fillStyle = '#182819';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(isAmmeter ? 'DC AMMETER (SERIES)' : 'DC VOLTMETER (PAR.)', 26, 46);
    ctx.textAlign = 'right';
    ctx.fillText(powerOn ? 'ON' : 'OFF', 484, 46);

    const displayStr = powerOn
      ? (isAmmeter ? value.toFixed(1) : value.toFixed(2))
      : '0.00';
    const unit = isAmmeter ? 'mA' : 'V';

    ctx.font = 'bold 94px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0c1c0e';
    ctx.fillText(displayStr, 386, 162);

    ctx.font = 'bold 48px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(unit, 400, 162);

    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillStyle = '#1b2e1d';
    ctx.textAlign = 'left';
    ctx.fillText(subLabel.toUpperCase(), 26, 224);

    const ratio = isAmmeter ? Math.min(1, value / 150) : Math.min(1, value / 12);
    const activeBars = powerOn ? Math.max(value > 0 ? 1 : 0, Math.round(ratio * 18)) : 0;
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i < activeBars ? '#102413' : 'rgba(16, 36, 19, 0.16)';
      ctx.fillRect(26 + i * 25, 182, 18, 14);
    }

    texture.needsUpdate = true;
  };

  update(0, true, isAmmeter ? 'I TOTAL' : 'V SOURCE');

  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  };
}

