import {
  calculateMicrometerReading,
  calculateVernierReading,
} from '../physics/calculations';

interface VernierLensProps {
  mm: number;
  hideNumericAnswer?: boolean;
}

/**
 * High-precision synchronized optical magnifier for the Vernier Caliper (0.05 mm LC).
 * Shifts main scale dynamically so the vernier zero & coinciding tick stay centered!
 */
export function VernierOpticalLens({ mm, hideNumericAnswer = false }: VernierLensProps) {
  const reading = calculateVernierReading(mm, 0.05);
  const pxPerMm = 14;
  // Center viewport around the vernier zero mark
  const viewWidth = 420;
  const zeroScreenX = 92;
  const mainOriginX = zeroScreenX - mm * pxPerMm;

  const minTick = Math.max(0, Math.floor(mm) - 8);
  const maxTick = Math.min(160, Math.floor(mm) + 28);

  const mainTicks: number[] = [];
  for (let t = minTick; t <= maxTick; t++) {
    mainTicks.push(t);
  }

  // Standard 0.05 mm vernier: 20 divisions span 19 mm -> 0.95 mm per vernier division
  const vernierStepPx = 0.95 * pxPerMm;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-300">2D Optical Scale Magnifier (LC = 0.05 mm)</span>
        {hideNumericAnswer ? (
          <span className="font-mono text-amber-400">
            QUIZ MODE · READ SCALE
          </span>
        ) : (
          <span className="font-mono font-bold text-emerald-400 tabular-nums">
            {reading.mainScaleMm} + {reading.vernierFractionMm.toFixed(2)} = {reading.totalMm.toFixed(2)} mm
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${viewWidth} 88`}
        className="w-full h-[74px] rounded border border-slate-800 bg-[#e2e8f0]"
        role="img"
        aria-label="عدسة مكبرة لقراءة القدمة ذات الورنية"
      >
        {/* Main Scale Metallic Top Band */}
        <rect x="0" y="0" width={viewWidth} height="44" fill="#eef2f6" />
        <line x1="0" y1="44" x2={viewWidth} y2="44" stroke="#64748b" strokeWidth="1.5" />

        {mainTicks.map((t) => {
          const x = mainOriginX + t * pxPerMm;
          if (x < -10 || x > viewWidth + 10) return null;
          const isCm = t % 10 === 0;
          const isHalf = t % 5 === 0;
          const h = isCm ? 22 : isHalf ? 16 : 11;
          return (
            <g key={t}>
              <line
                x1={x}
                y1={44}
                x2={x}
                y2={44 - h}
                stroke="#0f172a"
                strokeWidth={isCm ? 1.8 : 1.1}
              />
              {isCm && (
                <text
                  x={x}
                  y={16}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {t / 10}
                </text>
              )}
            </g>
          );
        })}

        {/* Vernier Scale Bottom Sliding Band */}
        <rect x="0" y="45" width={viewWidth} height="43" fill="#cbd5e1" />
        {Array.from({ length: 21 }, (_, idx) => {
          const x = zeroScreenX + idx * vernierStepPx;
          const isMajor = idx % 2 === 0;
          const isMatch = !hideNumericAnswer && idx === reading.vernierDivision;
          const strokeColor = idx === 0 ? '#dc2626' : isMatch ? '#0284c7' : '#0f172a';
          return (
            <g key={idx}>
              <line
                x1={x}
                y1={45}
                x2={x}
                y2={45 + (isMajor ? 21 : 14)}
                stroke={strokeColor}
                strokeWidth={idx === 0 || isMatch ? 2.2 : 1.1}
              />
              {isMatch && (
                <circle cx={x} cy={44.5} r={4.2} fill="none" stroke="#0284c7" strokeWidth="1.8" />
              )}
              {isMajor && (
                <text
                  x={x}
                  y={79}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill={strokeColor}
                >
                  {idx / 2}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface MicrometerLensProps {
  mm: number;
  hideNumericAnswer?: boolean;
}

/**
 * Synchronized optical close-up of Micrometer Sleeve (upper 1mm + lower 0.5mm ticks!)
 * and Rotating Thimble Drum (0..49) so students master the 0.5mm exam trap.
 */
export function MicrometerOpticalLens({ mm, hideNumericAnswer = false }: MicrometerLensProps) {
  const reading = calculateMicrometerReading(mm);
  const pxPerMm = 20;
  const edgeX = 240; // Left bevel edge of rotating thimble
  const sleeveOriginX = edgeX - mm * pxPerMm;

  const minMm = Math.max(0, Math.floor(mm) - 10);
  const maxMm = Math.min(25, Math.ceil(mm) + 1);
  const wholeTicks: number[] = [];
  for (let m = minMm; m <= maxMm; m++) wholeTicks.push(m);

  // Thimble visible divisions centered around reading.thimbleDivision
  const thimbleCenter = (mm / 0.5) * 50; // continuous division index
  const thimbleStepY = 9;
  const midY = 44;

  const visibleDivs: number[] = [];
  for (let offset = -5; offset <= 5; offset++) {
    visibleDivs.push(Math.round(thimbleCenter) + offset);
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-300">2D Sleeve &amp; Thimble Magnifier (LC = 0.01 mm)</span>
        {hideNumericAnswer ? (
          <span className="font-mono text-amber-400">
            QUIZ MODE · CHECK 0.5 mm MARK
          </span>
        ) : (
          <span className="font-mono font-bold text-emerald-400 tabular-nums">
            {reading.sleeveWholeMm}.0 {reading.hasHalfMm ? '+ 0.50' : '+ 0.00'} + {(reading.thimbleDivision * 0.01).toFixed(2)} = {reading.totalMm.toFixed(2)} mm
          </span>
        )}
      </div>

      <svg
        viewBox="0 0 420 88"
        className="w-full h-[74px] rounded border border-slate-800 bg-[#dde3ea]"
        role="img"
        aria-label="عدسة مكبرة لقراءة الميكرومتر اللولبي"
      >
        {/* Sleeve metallic background */}
        <rect x="0" y="0" width={edgeX} height="88" fill="#e5ebf2" />
        {/* Horizontal Datum Reference Line */}
        <line x1="0" y1={midY} x2={edgeX} y2={midY} stroke="#0f172a" strokeWidth="1.8" />

        {wholeTicks.map((m) => {
          const x = sleeveOriginX + m * pxPerMm;
          const halfX = x + pxPerMm * 0.5;
          const isFive = m % 5 === 0;
          return (
            <g key={m}>
              {x >= 4 && x <= edgeX - 1 && (
                <>
                  <line
                    x1={x}
                    y1={midY}
                    x2={x}
                    y2={midY - (isFive ? 22 : 14)}
                    stroke="#0f172a"
                    strokeWidth={isFive ? 1.8 : 1.2}
                  />
                  {isFive && (
                    <text
                      x={x}
                      y={16}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                      fill="#0f172a"
                    >
                      {m}
                    </text>
                  )}
                </>
              )}
              {/* Lower 0.5 mm half-mark highlighted clearly in amber-brown */}
              {m < 25 && halfX >= 4 && halfX <= edgeX - 1 && (
                <line
                  x1={halfX}
                  y1={midY}
                  x2={halfX}
                  y2={midY + 18}
                  stroke="#b45309"
                  strokeWidth="1.8"
                />
              )}
            </g>
          );
        })}

        {/* Rotating Thimble Drum Right Side */}
        <rect x={edgeX} y="0" width={420 - edgeX} height="88" fill="#cbd5e1" />
        <line x1={edgeX} y1="0" x2={edgeX} y2="88" stroke="#334155" strokeWidth="2.5" />

        {/* Red datum arrow pointing at thimble reading */}
        <polygon points={`${edgeX - 8},${midY - 4} ${edgeX},${midY} ${edgeX - 8},${midY + 4}`} fill="#dc2626" />

        {visibleDivs.map((rawIdx) => {
          const dy = (thimbleCenter - rawIdx) * thimbleStepY;
          const y = midY + dy;
          if (y < 4 || y > 84) return null;
          const modVal = ((rawIdx % 50) + 50) % 50;
          const isFive = modVal % 5 === 0;
          return (
            <g key={rawIdx}>
              <line
                x1={edgeX}
                y1={y}
                x2={edgeX + (isFive ? 30 : 18)}
                y2={y}
                stroke="#0f172a"
                strokeWidth={isFive ? 1.8 : 1.1}
              />
              {isFive && (
                <text
                  x={edgeX + 36}
                  y={y + 4}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {String(modVal).padStart(2, '0')}
                </text>
              )}
            </g>
          );
        })}

        {/* Knurled right grip ornament */}
        <rect x="330" y="0" width="90" height="88" fill="#94a3b8" />
        <line x1="330" y1="0" x2="330" y2="88" stroke="#475569" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
