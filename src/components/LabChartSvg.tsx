interface Point2D {
  x: number;
  y: number;
}

interface LabChartSvgProps {
  titleAr: string;
  xLabel: string;
  yLabel: string;
  points: Point2D[];
  slope: number;
  resultBadge: string;
}

export function LabChartSvg({
  titleAr,
  xLabel,
  yLabel,
  points,
  slope,
  resultBadge,
}: LabChartSvgProps) {
  const width = 360;
  const height = 210;
  const padL = 46;
  const padR = 18;
  const padT = 18;
  const padB = 34;

  const maxX = Math.max(0.05, ...points.map((p) => p.x)) * 1.15;
  const maxY = Math.max(0.5, ...points.map((p) => p.y), slope * maxX) * 1.15;

  const toSx = (x: number) => padL + (x / maxX) * (width - padL - padR);
  const toSy = (y: number) => height - padB - (y / maxY) * (height - padT - padB);

  const lineEndX = maxX * 0.96;
  const lineEndY = Math.min(maxY, slope * lineEndX);

  return (
    <div className="rounded-lg border border-slate-700/90 bg-[#0b1322] p-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-200">{titleAr}</span>
        <span className="font-mono font-bold text-sky-400 tabular-nums" dir="ltr">
          {resultBadge}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[185px] rounded bg-slate-950/80"
        role="img"
        aria-label={titleAr}
      >
        {/* Subtle coordinate grid */}
        {[0.25, 0.5, 0.75, 1].map((frac) => {
          const gy = height - padB - frac * (height - padT - padB);
          const gx = padL + frac * (width - padL - padR);
          return (
            <g key={frac}>
              <line
                x1={padL}
                y1={gy}
                x2={width - padR}
                y2={gy}
                stroke="#1e293b"
                strokeWidth="1"
              />
              <line
                x1={gx}
                y1={padT}
                x2={gx}
                y2={height - padB}
                stroke="#1e293b"
                strokeWidth="1"
              />
              <text
                x={padL - 6}
                y={gy + 3}
                textAnchor="end"
                fontSize="9"
                fill="#94a3b8"
                fontFamily="JetBrains Mono, monospace"
              >
                {(maxY * frac).toFixed(2)}
              </text>
              <text
                x={gx}
                y={height - padB + 13}
                textAnchor="middle"
                fontSize="9"
                fill="#94a3b8"
                fontFamily="JetBrains Mono, monospace"
              >
                {(maxX * frac).toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* Primary Axes */}
        <line
          x1={padL}
          y1={padT}
          x2={padL}
          y2={height - padB}
          stroke="#64748b"
          strokeWidth="1.5"
        />
        <line
          x1={padL}
          y1={height - padB}
          x2={width - padR}
          y2={height - padB}
          stroke="#64748b"
          strokeWidth="1.5"
        />

        {/* Best-fit regression line through origin */}
        {points.length > 0 && slope > 0 && (
          <line
            x1={toSx(0)}
            y1={toSy(0)}
            x2={toSx(lineEndX)}
            y2={toSy(lineEndY)}
            stroke="#f59e0b"
            strokeWidth="2"
            strokeDasharray="5 3"
          />
        )}

        {/* Measured data points */}
        {points.map((pt, i) => (
          <circle
            key={i}
            cx={toSx(pt.x)}
            cy={toSy(pt.y)}
            r={4.2}
            fill="#38bdf8"
            stroke="#0f172a"
            strokeWidth="1.5"
          />
        ))}

        {/* Axis Titles */}
        <text
          x={(padL + width - padR) / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#cbd5e1"
          fontFamily="JetBrains Mono, monospace"
        >
          {xLabel}
        </text>
        <text
          x={13}
          y={(padT + height - padB) / 2}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#cbd5e1"
          fontFamily="JetBrains Mono, monospace"
          transform={`rotate(-90 13 ${(padT + height - padB) / 2})`}
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
}
