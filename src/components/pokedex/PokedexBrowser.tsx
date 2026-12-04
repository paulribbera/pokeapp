'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_POKEDEX_SORT,
  filterAndSortPokemon,
  paginatePokemon,
  POKEDEX_PAGE_SIZE,
  type PokedexFilterCriteria,
  type PokedexListItem,
} from '@/lib/pokedex';
import type { PokemonMoveEntry } from '@/types/pokemon';
import { PokedexCard } from './PokedexCard';
import { PokedexDetailModal } from './PokedexDetailModal';
import { PokedexFilters } from './PokedexFilters';
import { PokedexPagination } from './PokedexPagination';

const INITIAL_CRITERIA: PokedexFilterCriteria = {
  query: '',
  type: 'all',
  size: 'all',
  sort: DEFAULT_POKEDEX_SORT,
};

export function PokedexBrowser({
  initialPokemon,
}: {
  initialPokemon: PokedexListItem[];
}) {
  const [criteria, setCriteria] =
    useState<PokedexFilterCriteria>(INITIAL_CRITERIA);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPokemon, setSelectedPokemon] =
    useState<PokedexListItem | null>(null);
  const [movesCache, setMovesCache] = useState<
    Record<number, PokemonMoveEntry[]>
  >({});
  const topRef = useRef<HTMLDivElement | null>(null);

  const filteredAndSorted = useMemo(
    () => filterAndSortPokemon(initialPokemon, criteria),
    [initialPokemon, criteria]
  );

  const paginated = useMemo(
    () => paginatePokemon(filteredAndSorted, currentPage, POKEDEX_PAGE_SIZE),
    [filteredAndSorted, currentPage]
  );

  const handleCriteriaChange = useCallback((next: PokedexFilterCriteria) => {
    setCriteria(next);
    setCurrentPage(1);
  }, []);

  const handleReset = useCallback(() => {
    setCriteria(INITIAL_CRITERIA);
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    setCurrentPage(nextPage);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleCacheMoves = useCallback(
    (pokemonId: number, moves: PokemonMoveEntry[]) => {
      setMovesCache((prev) =>
        prev[pokemonId] ? prev : { ...prev, [pokemonId]: moves }
      );
    },
    []
  );

  return (
    <div ref={topRef} className="space-y-5 scroll-mt-20">
      <PokedexFilters
        criteria={criteria}
        totalFiltered={filteredAndSorted.length}
        onChange={handleCriteriaChange}
        onReset={handleReset}
      />

      {paginated.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-surface p-8 text-center">
          <p className="text-base font-bold text-ink">
            No se encontraron Pokémon con esos filtros
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Prueba con otro número, otro nombre o restablece los filtros desplegables.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex h-9 items-center rounded-xl bg-poke-red px-4 text-xs font-bold text-white transition-opacity hover:opacity-90"
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <section
          aria-label="Listado paginado de Pokémon"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {paginated.items.map((pokemon) => (
            <PokedexCard
              key={pokemon.id}
              pokemon={pokemon}
              onSelect={setSelectedPokemon}
            />
          ))}
        </section>
      )}

      <PokedexPagination
        page={paginated.page}
        totalPages={paginated.totalPages}
        totalItems={paginated.totalItems}
        startIndex={paginated.startIndex}
        endIndex={paginated.endIndex}
        onPageChange={handlePageChange}
      />

      {selectedPokemon && (
        <PokedexDetailModal
          pokemon={selectedPokemon}
          cachedMoves={movesCache[selectedPokemon.id]}
          onCacheMoves={handleCacheMoves}
          onClose={() => setSelectedPokemon(null)}
        />
      )}
    </div>
  );
}
