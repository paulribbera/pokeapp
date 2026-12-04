'use client';

import { useTrainer } from '@/components/providers/TrainerProvider';
import { SIGN_IN_BONUS_TICKETS } from '@/types/trainer';

export function TrainerOverviewCards() {
  const { trainer } = useTrainer();

  const stats = [
    {
      label: 'Pokédex Kanto',
      value: `${trainer.unlockedPokemonIds.length} / 151`,
      hint: 'Pokémon capturados',
      accent: 'text-poke-red',
    },
    {
      label: 'Pokécuartos',
      value: `${trainer.pokecuartos} ₽`,
      hint: 'Saldo inicial de aventura',
      accent: 'text-amber-500',
    },
    {
      label: 'Tiradas de Bienvenida',
      value: `${trainer.pokeballTickets}`,
      hint: `+${SIGN_IN_BONUS_TICKETS} extra al iniciar sesión`,
      accent: 'text-poke-blue',
    },
    {
      label: 'Caramelos',
      value: `${trainer.candies}`,
      hint: 'Para evoluciones',
      accent: 'text-poke-emerald',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-xs transition-colors"
        >
          <p className="text-xs font-semibold text-ink-muted">{stat.label}</p>
          <p className={`mt-2 font-mono text-2xl font-extrabold ${stat.accent}`}>
            {stat.value}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">{stat.hint}</p>
        </div>
      ))}
    </div>
  );
}
