import type { Metadata } from 'next';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { RouletteMachine } from '@/components/roulette/RouletteMachine';

export const metadata: Metadata = {
  title: 'Ruleta Pokéball — PokéApp Kanto',
  description:
    'Gira la ruleta con tus tiradas o Pokécuartos para desbloquear los 151 Pokémon de Kanto. Probabilidades visibles y sin dinero real.',
};

export default function RuletaPage() {
  return (
    <PageContainer
      badge="Desbloquea Pokémon"
      title="Ruleta Pokéball"
      subtitle="Elige una Pokéball, gira la ruleta y descubre qué Pokémon de Kanto se une a tu colección. Los repetidos te dan caramelos para futuras evoluciones."
      headerActions={
        <Link
          href="/legal/terminos#ruleta"
          className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
        >
          Reglas de la ruleta
        </Link>
      }
    >
      <RouletteMachine />
    </PageContainer>
  );
}
