import Image from 'next/image';
import { WORDLE_COLUMNS } from '@/config/wordle';
import type { CellStatus, WordleCell, WordleRow } from '@/lib/wordle/compare';

const STATUS_CLASS: Record<CellStatus, string> = {
  correct: 'bg-emerald-500 border-emerald-600',
  partial: 'bg-amber-400 border-amber-500 text-amber-950',
  wrong: 'bg-rose-500 border-rose-600',
};

const STATUS_LABEL: Record<CellStatus, string> = {
  correct: 'coincide',
  partial: 'coincide en parte',
  wrong: 'no coincide',
};

export const STATUS_EMOJI: Record<CellStatus, string> = {
  correct: '🟩',
  partial: '🟨',
  wrong: '🟥',
};

function Cell({ cell, delay }: { cell: WordleCell; delay: number }) {
  const hint = cell.hint === 'up' ? 'el secreto es mayor' : cell.hint === 'down' ? 'el secreto es menor' : '';
  return (
    <div
      role="cell"
      aria-label={`${cell.value}: ${STATUS_LABEL[cell.status]}${hint ? `, ${hint}` : ''}`}
      style={{ animationDelay: `${delay}ms` }}
      className={`wordle-cell relative flex h-16 flex-col items-center justify-center overflow-hidden rounded-lg border-2 px-1 text-center text-[11px] leading-tight font-bold text-white sm:text-xs ${STATUS_CLASS[cell.status]}`}
    >
      {cell.hint && (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-4xl font-black opacity-25">
          {cell.hint === 'up' ? '▲' : '▼'}
        </span>
      )}
      <span className="relative">{cell.value}</span>
    </div>
  );
}

export function WordleBoard({ rows }: { rows: WordleRow[] }) {
  if (rows.length === 0) return null;
  const ordered = [...rows].reverse(); // el intento más reciente arriba

  return (
    <div className="overflow-x-auto pb-2">
      <div role="table" aria-label="Tus intentos" className="min-w-[680px] space-y-2">
        <div role="row" className="grid grid-cols-8 gap-1.5 px-0.5">
          <div role="columnheader" className="text-center text-[11px] font-bold text-ink-muted uppercase">
            Pokémon
          </div>
          {WORDLE_COLUMNS.map((c) => (
            <div key={c.key} role="columnheader" className="text-center text-[11px] font-bold text-ink-muted uppercase">
              {c.label}
            </div>
          ))}
        </div>

        {ordered.map((row, index) => (
          <div key={row.pokemonId} role="row" className="grid grid-cols-8 gap-1.5">
            <div
              role="cell"
              title={row.name}
              className={`flex h-16 flex-col items-center justify-center rounded-lg border-2 bg-surface-muted ${
                row.solved ? 'border-emerald-500' : 'border-border-subtle'
              }`}
            >
              <Image src={row.sprite} alt={row.name} width={48} height={48} className="pixel-art h-12 w-12" />
            </div>
            {WORDLE_COLUMNS.map((c, i) => (
              <Cell key={c.key} cell={row.cells[c.key]} delay={index === 0 ? i * 90 : 0} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function WordleLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3.5 w-3.5 rounded bg-emerald-500" /> Coincide
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3.5 w-3.5 rounded bg-amber-400" /> Tipo correcto en otra posición
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3.5 w-3.5 rounded bg-rose-500" /> No coincide
      </span>
      <span className="inline-flex items-center gap-1.5">▲▼ El secreto es mayor / menor</span>
    </div>
  );
}
