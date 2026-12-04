'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatHeightMeters,
  formatWeightKg,
  TYPE_BADGE_CLASSES,
  type PokedexListItem,
} from '@/lib/pokedex';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import type { PokemonMoveEntry, PokemonMoveMethod } from '@/types/pokemon';

interface PokedexDetailModalProps {
  pokemon: PokedexListItem;
  cachedMoves?: PokemonMoveEntry[];
  onCacheMoves: (pokemonId: number, moves: PokemonMoveEntry[]) => void;
  onClose: () => void;
}

type MoveTab = 'all' | 'level-up' | 'machine' | 'special';

const METHOD_LABELS: Record<PokemonMoveMethod, string> = {
  'level-up': 'Nivel',
  machine: 'MT / MO',
  tutor: 'Tutor',
  egg: 'Huevo',
  other: 'Especial',
};

export function PokedexDetailModal({
  pokemon,
  cachedMoves,
  onCacheMoves,
  onClose,
}: PokedexDetailModalProps) {
  const [moves, setMoves] = useState<PokemonMoveEntry[]>(cachedMoves ?? []);
  const [loadingMoves, setLoadingMoves] = useState(!cachedMoves);
  const [movesError, setMovesError] = useState(false);
  const [moveTab, setMoveTab] = useState<MoveTab>('all');
  const [isPlayingCry, setIsPlayingCry] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Cerrar con Escape y bloquear scroll del documento mientras el modal está abierto
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [onClose]);

  // Cargar movimientos bajo demanda desde Supabase (solo si no están en caché)
  useEffect(() => {
    if (cachedMoves) return;

    let cancelled = false;
    const supabase = createSupabasePublicClient();

    supabase
      .from('pokemon_catalog')
      .select('moves')
      .eq('id', pokemon.id)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setMovesError(true);
          setLoadingMoves(false);
          return;
        }
        const loadedMoves = Array.isArray(data.moves)
          ? (data.moves as PokemonMoveEntry[])
          : [];
        setMoves(loadedMoves);
        onCacheMoves(pokemon.id, loadedMoves);
        setLoadingMoves(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pokemon.id, cachedMoves, onCacheMoves]);

  function handlePlayCry() {
    if (!pokemon.cry_url) return;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      const audio = new Audio(pokemon.cry_url);
      audioRef.current = audio;
      setIsPlayingCry(true);
      audio.onended = () => setIsPlayingCry(false);
      audio.onerror = () => setIsPlayingCry(false);
      void audio.play().catch(() => setIsPlayingCry(false));
    } catch {
      setIsPlayingCry(false);
    }
  }

  const filteredMoves = useMemo(() => {
    if (moveTab === 'all') return moves;
    if (moveTab === 'level-up') {
      return moves.filter((m) => m.method === 'level-up');
    }
    if (moveTab === 'machine') {
      return moves.filter((m) => m.method === 'machine');
    }
    return moves.filter(
      (m) => m.method === 'tutor' || m.method === 'egg' || m.method === 'other'
    );
  }, [moves, moveTab]);

  const stats = [
    { label: 'PS', value: pokemon.hp, color: 'bg-emerald-500' },
    { label: 'Ataque', value: pokemon.attack, color: 'bg-red-500' },
    { label: 'Defensa', value: pokemon.defense, color: 'bg-orange-500' },
    { label: 'At. Esp.', value: pokemon.sp_attack, color: 'bg-blue-500' },
    { label: 'Def. Esp.', value: pokemon.sp_defense, color: 'bg-indigo-500' },
    { label: 'Velocidad', value: pokemon.speed, color: 'bg-amber-400' },
  ];

  const generations =
    pokemon.generations && pokemon.generations.length > 0
      ? pokemon.generations
      : ['Gen I'];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pokedex-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-2xl">
        {/* Cabecera fija */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border-subtle bg-surface px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-pixel text-xs text-poke-red">
                #{String(pokemon.id).padStart(3, '0')}
              </span>
              {pokemon.genus_es && (
                <span className="text-xs font-medium text-ink-muted">
                  · {pokemon.genus_es}
                </span>
              )}
            </div>
            <h2
              id="pokedex-modal-title"
              className="mt-1 truncate text-xl font-extrabold text-ink sm:text-2xl"
            >
              {pokemon.name}
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {pokemon.types_es.map((typeName) => (
                <span
                  key={typeName}
                  className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                    TYPE_BADGE_CLASSES[typeName] ??
                    'bg-surface-muted text-ink'
                  }`}
                >
                  {typeName}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha de Pokémon"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-app text-sm font-bold text-ink transition-colors hover:bg-surface-muted"
          >
            ✕
          </button>
        </div>

        {/* Cuerpo con scroll interno para que el modal nunca sobrepase la pantalla */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Sprites Normal y Shiny + botón de grito */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center rounded-2xl border border-border-subtle bg-app p-3">
              <span className="text-[11px] font-bold tracking-wide text-ink-muted uppercase">
                Sprite Normal
              </span>
              <Image
                src={pokemon.sprite_pixel}
                alt={`${pokemon.name} normal`}
                width={96}
                height={96}
                className="pixel-art mt-1 h-24 w-24"
              />
            </div>

            <div className="flex flex-col items-center rounded-2xl border border-border-subtle bg-app p-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wide text-amber-600 uppercase dark:text-amber-300">
                ★ Sprite Shiny
              </span>
              {pokemon.sprite_shiny ? (
                <Image
                  src={pokemon.sprite_shiny}
                  alt={`${pokemon.name} shiny`}
                  width={96}
                  height={96}
                  className="pixel-art mt-1 h-24 w-24"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center text-xs text-ink-muted">
                  No disponible
                </div>
              )}
            </div>
          </div>

          {/* Botón de grito + Altura y Peso */}
          <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              disabled={!pokemon.cry_url}
              onClick={handlePlayCry}
              className="inline-flex h-full min-h-14 items-center justify-center gap-2 rounded-2xl border border-poke-red/30 bg-poke-red-soft px-4 py-3 text-sm font-bold text-poke-red transition-colors hover:bg-poke-red hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <span>{isPlayingCry ? 'Sonando...' : 'Reproducir grito'}</span>
            </button>

            <div className="rounded-2xl border border-border-subtle bg-app px-4 py-3">
              <span className="block text-[11px] font-semibold text-ink-muted uppercase">
                Altura
              </span>
              <span className="mt-0.5 block font-mono text-base font-extrabold text-ink">
                {formatHeightMeters(pokemon.height_dm)}
              </span>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-app px-4 py-3">
              <span className="block text-[11px] font-semibold text-ink-muted uppercase">
                Peso
              </span>
              <span className="mt-0.5 block font-mono text-base font-extrabold text-ink">
                {formatWeightKg(pokemon.weight_hg)}
              </span>
            </div>
          </div>

          {/* Descripción */}
          <section className="space-y-1.5">
            <h3 className="text-xs font-bold tracking-wide text-ink-muted uppercase">
              Descripción Pokédex
            </h3>
            <p className="rounded-2xl border border-border-subtle bg-app p-3.5 text-sm leading-relaxed text-ink">
              {pokemon.description_es}
            </p>
          </section>

          {/* Generaciones donde aparece */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold tracking-wide text-ink-muted uppercase">
              Generaciones en las que se encuentra
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {generations.map((gen) => (
                <span
                  key={gen}
                  className="rounded-lg border border-border-subtle bg-surface-muted px-2.5 py-1 font-mono text-xs font-bold text-ink"
                >
                  {gen}
                </span>
              ))}
            </div>
          </section>

          {/* Estadísticas Base */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wide text-ink-muted uppercase">
                Estadísticas base
              </h3>
              <span className="font-mono text-xs font-bold text-ink">
                Total: {pokemon.base_stat_total}
              </span>
            </div>

            <div className="space-y-2 rounded-2xl border border-border-subtle bg-app p-3.5">
              {stats.map((stat) => {
                const pct = Math.min(100, Math.round((stat.value / 180) * 100));
                return (
                  <div
                    key={stat.label}
                    className="grid grid-cols-[78px_38px_1fr] items-center gap-2 text-xs"
                  >
                    <span className="font-semibold text-ink-muted">
                      {stat.label}
                    </span>
                    <span className="text-right font-mono font-bold text-ink">
                      {stat.value}
                    </span>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className={`h-full rounded-full ${stat.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Movimientos que puede aprender */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold tracking-wide text-ink-muted uppercase">
                Movimientos que puede aprender ({moves.length})
              </h3>

              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'all', label: 'Todos' },
                    { id: 'level-up', label: 'Nivel' },
                    { id: 'machine', label: 'MT/MO' },
                    { id: 'special', label: 'Tutor/Huevo' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMoveTab(tab.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      moveTab === tab.id
                        ? 'bg-poke-red text-white'
                        : 'bg-surface-muted text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingMoves ? (
              <div className="rounded-2xl border border-border-subtle bg-app p-4 text-center text-xs text-ink-muted">
                Cargando movimientos...
              </div>
            ) : movesError ? (
              <div className="rounded-2xl border border-border-subtle bg-app p-4 text-center text-xs text-ink-muted">
                No se pudieron cargar los movimientos en este momento.
              </div>
            ) : filteredMoves.length === 0 ? (
              <div className="rounded-2xl border border-border-subtle bg-app p-4 text-center text-xs text-ink-muted">
                No hay movimientos en esta categoría.
              </div>
            ) : (
              <div className="grid max-h-56 gap-2 overflow-y-auto rounded-2xl border border-border-subtle bg-app p-3 sm:grid-cols-2">
                {filteredMoves.map((move) => (
                  <div
                    key={move.slug}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle/70 bg-surface px-3 py-2 text-xs"
                  >
                    <span className="truncate font-semibold text-ink">
                      {move.nameEs}
                    </span>
                    <span className="shrink-0 rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[10px] font-bold text-ink-muted">
                      {move.method === 'level-up' && move.level > 0
                        ? `Nv. ${move.level}`
                        : METHOD_LABELS[move.method]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
