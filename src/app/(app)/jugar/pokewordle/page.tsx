import type { Metadata } from 'next';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { PokeWordleGame } from '@/components/wordle/PokeWordleGame';
import type { GuessOption } from '@/components/wordle/GuessInput';
import { getWordleCatalog } from '@/lib/wordle/catalog';

export const metadata: Metadata = {
  title: 'PokéWordle — PokéApp Kanto',
  description:
    'Adivina el Pokémon de Kanto del día por sus tipos, hábitat, color, fase evolutiva, altura y peso. Reto diario y modo infinito.',
};

async function getOptions(): Promise<GuessOption[]> {
  try {
    const catalog = await getWordleCatalog();
    return catalog.map((p) => ({ id: p.id, name: p.name, sprite: p.sprite_pixel }));
  } catch {
    return [];
  }
}

export default async function PokeWordlePage() {
  const options = await getOptions();

  return (
    <PageContainer
      badge="Minijuego · Kanto"
      title="PokéWordle"
      subtitle="Escribe un Pokémon y las casillas te dirán qué tiene en común con el secreto: tipos, hábitat, color, fase evolutiva, altura y peso. ¡Adivínalo en el menor número de intentos!"
      headerActions={
        <Link
          href="/jugar"
          className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
        >
          Otros minijuegos
        </Link>
      }
    >
      {options.length > 0 ? (
        <PokeWordleGame options={options} />
      ) : (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-surface p-6 text-center text-sm text-ink-muted">
          No se pudo cargar la Pokédex ahora mismo. Recarga la página en unos segundos.
        </div>
      )}
    </PageContainer>
  );
}
