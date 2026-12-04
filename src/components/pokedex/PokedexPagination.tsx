'use client';

interface PokedexPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (nextPage: number) => void;
}

function buildPageTokens(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const tokens: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) tokens.push('ellipsis');
  for (let p = left; p <= right; p++) {
    tokens.push(p);
  }
  if (right < total - 1) tokens.push('ellipsis');
  tokens.push(total);

  return tokens;
}

export function PokedexPagination({
  page,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
}: PokedexPaginationProps) {
  if (totalItems === 0) return null;

  const tokens = buildPageTokens(page, totalPages);

  return (
    <nav
      aria-label="Paginación de Pokédex"
      className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface px-4 py-3 sm:flex-row"
    >
      <p className="text-xs text-ink-muted">
        Mostrando{' '}
        <span className="font-mono font-bold text-ink">
          {startIndex}–{endIndex}
        </span>{' '}
        de <span className="font-mono font-bold text-ink">{totalItems}</span>{' '}
        Pokémon
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-9 items-center rounded-xl border border-border-subtle bg-app px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-45"
        >
          ← Anterior
        </button>

        {tokens.map((token, idx) =>
          token === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-xs text-ink-muted"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={token}
              type="button"
              onClick={() => onPageChange(token)}
              aria-current={token === page ? 'page' : undefined}
              className={`inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-2.5 font-mono text-xs font-bold transition-colors ${
                token === page
                  ? 'bg-poke-red text-white shadow-xs'
                  : 'border border-border-subtle bg-app text-ink hover:bg-surface-muted'
              }`}
            >
              {token}
            </button>
          )
        )}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-9 items-center rounded-xl border border-border-subtle bg-app px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-45"
        >
          Siguiente →
        </button>
      </div>
    </nav>
  );
}
