'use client';

import { RARITY_META, RARITY_ORDER, type BallConfig } from '@/config/roulette';
import type { PokemonRarity } from '@/types/pokemon';

export interface WheelSegment {
  rarity: PokemonRarity;
  start: number; // grados desde arriba, en sentido horario
  end: number;
}

export function buildSegments(ball: BallConfig): WheelSegment[] {
  const active = RARITY_ORDER.filter((r) => ball.odds[r] > 0);
  const total = active.reduce((acc, r) => acc + ball.odds[r], 0);
  let cursor = 0;
  return active.map((rarity) => {
    const span = (ball.odds[rarity] / total) * 360;
    const seg = { rarity, start: cursor, end: cursor + span };
    cursor += span;
    return seg;
  });
}

const R = 92;

function polar(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return [radius * Math.sin(rad), -radius * Math.cos(rad)] as const;
}

function arcPath(start: number, end: number) {
  // Un segmento de 360° no se puede dibujar como un solo arco.
  if (end - start >= 359.99) {
    return `M 0 ${-R} A ${R} ${R} 0 1 1 0 ${R} A ${R} ${R} 0 1 1 0 ${-R} Z`;
  }
  const [x0, y0] = polar(start, R);
  const [x1, y1] = polar(end, R);
  const large = end - start > 180 ? 1 : 0;
  return `M 0 0 L ${x0} ${y0} A ${R} ${R} 0 ${large} 1 ${x1} ${y1} Z`;
}

export function RouletteWheel({
  ball,
  rotation,
  durationMs,
  onSpinEnd,
}: {
  ball: BallConfig;
  rotation: number;
  durationMs: number;
  onSpinEnd: () => void;
}) {
  const segments = buildSegments(ball);
  const [top, band] = ball.colors;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px]">
      {/* Puntero fijo arriba */}
      <svg
        viewBox="0 0 40 36"
        aria-hidden="true"
        className="absolute top-[-6px] left-1/2 z-10 h-9 w-10 -translate-x-1/2 drop-shadow-md"
      >
        <path d="M4 2 H36 L20 32 Z" fill="var(--accent-red)" stroke="white" strokeWidth="3" strokeLinejoin="round" />
      </svg>

      <svg viewBox="-100 -100 200 200" className="h-full w-full drop-shadow-xl" role="img" aria-label={`Rueda de la ${ball.name}`}>
        <circle r="99" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="2" />
        <g
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: `transform ${durationMs}ms cubic-bezier(0.12, 0.8, 0.18, 1)`,
          }}
          onTransitionEnd={(e) => {
            if (e.propertyName === 'transform') onSpinEnd();
          }}
        >
          {segments.map((seg) => {
            const meta = RARITY_META[seg.rarity];
            const mid = (seg.start + seg.end) / 2;
            const span = seg.end - seg.start;
            const [tx, ty] = polar(mid, R * 0.66);
            return (
              <g key={seg.rarity}>
                <path d={arcPath(seg.start, seg.end)} fill={meta.color} stroke="white" strokeWidth="1.5" />
                {span >= 18 && (
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${mid} ${tx} ${ty})`}
                    fill="white"
                    fontSize={span >= 40 ? 9 : 7}
                    fontWeight={800}
                    style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.25)', strokeWidth: 2 }}
                  >
                    {ball.odds[seg.rarity]}%
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* Pokéball central (no gira) */}
        <g>
          <circle r="30" fill="white" stroke="#1f2937" strokeWidth="4" />
          <path d="M -30 0 A 30 30 0 0 1 30 0 Z" fill={top} stroke="#1f2937" strokeWidth="4" />
          <rect x="-30" y="-3" width="60" height="6" fill={band} />
          <circle r="10" fill="white" stroke="#1f2937" strokeWidth="4" />
          <circle r="4" fill="white" stroke="#1f2937" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
}

export function BallIcon({ ball, className }: { ball: BallConfig; className?: string }) {
  const [top, band] = ball.colors;
  return (
    <svg viewBox="-12 -12 24 24" className={className} aria-hidden="true">
      <circle r="11" fill="white" stroke="#1f2937" strokeWidth="1.6" />
      <path d="M -11 0 A 11 11 0 0 1 11 0 Z" fill={top} stroke="#1f2937" strokeWidth="1.6" />
      <rect x="-11" y="-1" width="22" height="2" fill={band} />
      <circle r="3.6" fill="white" stroke="#1f2937" strokeWidth="1.6" />
    </svg>
  );
}
