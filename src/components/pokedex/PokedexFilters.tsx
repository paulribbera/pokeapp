'use client';

import { useState } from 'react';
import {
  DEFAULT_POKEDEX_SORT,
  KANTO_TYPES_ES,
  type PokedexFilterCriteria,
  type PokedexSizeFilter,
  type PokedexSortOption,
} from '@/lib/pokedex';

interface PokedexFiltersProps {
  criteria: PokedexFilterCriteria;
  totalFiltered: number;
  onChange: (next: PokedexFilterCriteria) => void;
  onReset: () => void;
}

export function PokedexFilters({
  criteria,
  totalFiltered,
  onChange,
  onReset,
}: PokedexFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const activeFiltersCount =
    (criteria.type !== 'all' ? 1 : 0) +
    (criteria.size !== 'all' ? 1 : 0) +
    (criteria.sort !== DEFAULT_POKEDEX_SORT ? 1 : 0);

  const hasAnyActive = activeFiltersCount > 0 || criteria.query.trim() !== '';

  return (
    <section
      aria-label="Buscador y filtros de la Pokédex"
      className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-xs"
    >
      {/* Buscador principal + botón para desplegar filtros */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={criteria.query}
            onChange={(e) =>
              onChange({ ...criteria, query: e.target.value })
            }
            placeholder="Buscar por nombre o nº (ej. Bulbasaur, 025, #150)..."
            aria-label="Buscar Pokémon por nombre o número"
            className="h-11 w-full rounded-xl border border-border-subtle bg-app pr-10 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-poke-red focus:outline-none"
          />
          {criteria.query && (
            <button
              type="button"
              onClick={() => onChange({ ...criteria, query: '' })}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-xs text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              ✕
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="pokedex-dropdown-filters"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface-muted px-4 text-sm font-semibold text-ink transition-colors hover:border-poke-red/40"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4 text-poke-red"
          >
            <path d="M3 6h18" />
            <path d="M7 12h10" />
            <path d="M10 18h4" />
          </svg>
          <span>Filtros y orden</span>
          {activeFiltersCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-poke-red px-1.5 text-[11px] font-bold text-white">
              {activeFiltersCount}
            </span>
          )}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`h-4 w-4 text-ink-muted transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {/* Panel desplegable de filtros (plegado por defecto) */}
      {isOpen && (
        <div
          id="pokedex-dropdown-filters"
          className="mt-4 border-t border-border-subtle pt-4"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-ink-muted">
                Ordenar por
              </span>
              <select
                value={criteria.sort}
                onChange={(e) =>
                  onChange({
                    ...criteria,
                    sort: e.target.value as PokedexSortOption,
                  })
                }
                className="h-10 w-full rounded-xl border border-border-subtle bg-app px-3 text-sm font-medium text-ink focus:border-poke-red focus:outline-none"
              >
                <option value="id-asc">Nº Pokédex: Ascendente (#001 → #151)</option>
                <option value="id-desc">Nº Pokédex: Descendente (#151 → #001)</option>
                <option value="type-asc">Tipo (A–Z)</option>
                <option value="size-desc">Tamaño: Mayor a menor</option>
                <option value="size-asc">Tamaño: Menor a mayor</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-ink-muted">
                Tipo
              </span>
              <select
                value={criteria.type}
                onChange={(e) =>
                  onChange({ ...criteria, type: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-border-subtle bg-app px-3 text-sm font-medium text-ink focus:border-poke-red focus:outline-none"
              >
                <option value="all">Todos los tipos</option>
                {KANTO_TYPES_ES.map((typeName) => (
                  <option key={typeName} value={typeName}>
                    {typeName}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-ink-muted">
                Tamaño (Altura)
              </span>
              <select
                value={criteria.size}
                onChange={(e) =>
                  onChange({
                    ...criteria,
                    size: e.target.value as PokedexSizeFilter,
                  })
                }
                className="h-10 w-full rounded-xl border border-border-subtle bg-app px-3 text-sm font-medium text-ink focus:border-poke-red focus:outline-none"
              >
                <option value="all">Todos los tamaños</option>
                <option value="small">Pequeño (&lt; 0.8 m)</option>
                <option value="medium">Mediano (0.8 – 1.5 m)</option>
                <option value="large">Grande (&gt; 1.5 m)</option>
              </select>
            </label>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>
              Resultados encontrados:{' '}
              <strong className="font-mono text-ink">{totalFiltered}</strong>
            </span>
            {hasAnyActive && (
              <button
                type="button"
                onClick={onReset}
                className="font-semibold text-poke-red hover:underline"
              >
                Restablecer filtros
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
