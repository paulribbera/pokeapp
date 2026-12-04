'use client';

import Image from 'next/image';
import { useTrainer } from '@/components/providers/TrainerProvider';
import {
  formatHeightMeters,
  formatWeightKg,
  TYPE_BADGE_CLASSES,
  type PokedexListItem,
} from '@/lib/pokedex';

interface PokedexCardProps {
  pokemon: PokedexListItem;
  onSelect: (pokemon: PokedexListItem) => void;
}

export function PokedexCard({ pokemon, onSelect }: PokedexCardProps) {
  const paddedId = String(pokemon.id).padStart(3, '0');
  const { trainer } = useTrainer();
  const caught = trainer.unlockedPokemonIds.includes(pokemon.id);
  const shiny = trainer.shinyPokemonIds.includes(pokemon.id);

  return (
    <button
      type="button"
      onClick={() => onSelect(pokemon)}
      className="group flex h-full w-full flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-poke-red/50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-poke-red focus-visible:outline-none"
    >
      <div className="flex w-full items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="font-pixel text-[11px] text-ink-muted">
              #{paddedId}
            </span>
            {caught && (
              <span
                title="Lo tienes en tu colección"
                className="rounded-md bg-poke-emerald/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
              >
                Capturado
              </span>
            )}
            {shiny && (
              <span title="Tienes su versión shiny" className="text-xs">
                ✨
              </span>
            )}
          </span>
          <h2 className="mt-0.5 truncate text-lg font-extrabold text-ink group-hover:text-poke-red">
            {pokemon.name}
          </h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {pokemon.types_es.map((typeName) => (
              <span
                key={typeName}
                className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                  TYPE_BADGE_CLASSES[typeName] ??
                  'bg-surface-muted text-ink'
                }`}
              >
                {typeName}
              </span>
            ))}
          </div>
        </div>

        <Image
          src={pokemon.sprite_pixel}
          alt={pokemon.name}
          width={80}
          height={80}
          className="pixel-art h-20 w-20 shrink-0 rounded-xl bg-surface-muted p-1 transition-transform group-hover:scale-105"
        />
      </div>

      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-muted">
        {pokemon.description_es}
      </p>

      <div className="mt-4 flex w-full items-center justify-between border-t border-border-subtle/70 pt-2.5 text-[11px] font-medium text-ink-muted">
        <div className="flex items-center gap-3 font-mono">
          <span>{formatHeightMeters(pokemon.height_dm)}</span>
          <span>·</span>
          <span>{formatWeightKg(pokemon.weight_hg)}</span>
        </div>
        <span className="font-semibold text-poke-red opacity-85 group-hover:opacity-100">
          Ver ficha →
        </span>
      </div>
    </button>
  );
}
