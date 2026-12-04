import type { Metadata } from 'next';
import Link from 'next/link';
import { NavIcon } from '@/components/layout/NavIcon';
import { PageContainer } from '@/components/layout/PageContainer';
import { APP_NAVIGATION } from '@/config/navigation';

export const metadata: Metadata = {
  title: 'Minijuegos — PokéApp Kanto',
  description: 'Minijuegos de los 151 Pokémon de Kanto para ganar Pokécuartos y tiradas.',
};

export default function JugarPage() {
  const games = APP_NAVIGATION.find((item) => item.id === 'jugar')?.children ?? [];

  return (
    <PageContainer
      badge="Gana Pokécuartos y tiradas"
      title="Minijuegos"
      subtitle="Pon a prueba lo que sabes de Kanto. Cada victoria te da recursos para la Ruleta Pokéball."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {games.map((game) =>
          game.available ? (
            <Link
              key={game.id}
              href={game.href}
              className="group flex flex-col rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs transition-all hover:border-poke-red/50 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-poke-red-soft text-poke-red">
                    <NavIcon name={game.icon} className="h-5 w-5" />
                  </div>
                  <h2 className="font-bold text-ink group-hover:text-poke-red">{game.label}</h2>
                </div>
                {game.badge && (
                  <span className="rounded-md bg-poke-red px-2.5 py-1 text-xs font-bold text-white">{game.badge}</span>
                )}
              </div>
              <p className="mt-3 text-sm text-ink-muted">{game.description}</p>
            </Link>
          ) : (
            <div
              key={game.id}
              aria-disabled="true"
              className="flex flex-col rounded-2xl border border-dashed border-border-subtle bg-surface/90 p-5 backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-ink-muted">
                    <NavIcon name={game.icon} className="h-5 w-5" />
                  </div>
                  <h2 className="font-bold text-ink">{game.label}</h2>
                </div>
                <span className="rounded-md bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                  {game.badge ?? 'Pronto'}
                </span>
              </div>
              <p className="mt-3 text-sm text-ink-muted">{game.description}</p>
            </div>
          )
        )}
      </div>
    </PageContainer>
  );
}
