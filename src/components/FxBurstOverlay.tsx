import { useMemo } from 'react';

interface FxBurstOverlayProps {
  burstKey: number;
  variant: 'success' | 'action';
}

interface SparkSpec {
  id: number;
  dx: string;
  dy: string;
  rot: string;
  color: string;
  size: number;
  delayMs: number;
}

const SUCCESS_COLORS = ['#34d399', '#38bdf8', '#60a5fa', '#fbbf24', '#a78bfa'];
const ACTION_COLORS = ['#38bdf8', '#60a5fa', '#818cf8', '#22d3ee'];

/**
 * Lightweight, self-cleaning celebratory spark burst triggered on quiz pass or 3D mission verify.
 * Pure CSS transform animations on a pointer-events-none fixed overlay (zero JS animation loop).
 */
export function FxBurstOverlay({ burstKey, variant }: FxBurstOverlayProps) {
  const sparks = useMemo<SparkSpec[]>(() => {
    if (burstKey === 0) return [];
    const count = variant === 'success' ? 24 : 14;
    const palette = variant === 'success' ? SUCCESS_COLORS : ACTION_COLORS;
    const items: SparkSpec[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + ((burstKey * 0.37 + i * 0.19) % 0.35);
      const radius = 85 + ((i * 37 + burstKey * 29) % 120);
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius - 32;
      const rot = ((i % 2 === 0 ? 1 : -1) * (120 + ((i * 47) % 240))).toFixed(0);
      items.push({
        id: i,
        dx: `${dx.toFixed(1)}px`,
        dy: `${dy.toFixed(1)}px`,
        rot: `${rot}deg`,
        color: palette[i % palette.length],
        size: i % 3 === 0 ? 8 : 6,
        delayMs: (i % 5) * 18,
      });
    }
    return items;
  }, [burstKey, variant]);

  if (burstKey === 0 || sparks.length === 0) return null;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2">
        {sparks.map((s) => (
          <span
            key={s.id}
            className="fx-confetti-piece absolute block rounded-[2px]"
            style={
              {
                width: `${s.size}px`,
                height: `${s.size * 0.58}px`,
                backgroundColor: s.color,
                boxShadow: `0 0 8px ${s.color}`,
                animationDelay: `${s.delayMs}ms`,
                '--fx-dx': s.dx,
                '--fx-dy': s.dy,
                '--fx-rot': s.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
