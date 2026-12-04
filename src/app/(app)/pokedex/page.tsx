import { cacheLife } from 'next/cache';
import Image from 'next/image';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import type { PokemonCatalog } from '@/types/pokemon';

type PokemonPreviewItem = Pick<
  PokemonCatalog,
  'id' | 'name' | 'types_es' | 'description_es' | 'sprite_pixel' | 'rarity'
>;

async function getKantoPokedexPreview(): Promise<{
  totalCount: number;
  preview: PokemonPreviewItem[];
}> {
  'use cache';
  cacheLife('hours');

  try {
    const supabase = createSupabasePublicClient();

    const [{ count }, { data }] = await Promise.all([
      supabase
        .from('pokemon_catalog')
        .select('id', { count: 'exact', head: true }),
      supabase
        .from('pokemon_catalog')
        .select('id, name, types_es, description_es, sprite_pixel, rarity')
        .in('id', [1, 4, 7, 25, 133, 150])
        .order('id', { ascending: true }),
    ]);

    return {
      totalCount: count ?? 0,
      preview: (data as PokemonPreviewItem[] | null) ?? [],
    };
  } catch {
    return {
      totalCount: 0,
      preview: [],
    };
  }
}

export default async function PokedexPage() {
  const { totalCount, preview } = await getKantoPokedexPreview();

  return (
    <PageContainer
      badge={`Base de Datos · ${totalCount || 151} Pokémon`}
      title="Pokédex de Kanto"
      subtitle="Ruta base conectada al catálogo de Supabase en español. En la siguiente fase añadiremos el listado completo (#001–#151), filtros por tipo, buscador y fichas detalladas."
      headerActions={
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
        >
          Volver al Inicio
        </Link>
      }
    >
      <div className="rounded-2xl border border-border-subtle bg-surface p-4 text-sm text-ink-muted">
        Estado de conexión con Supabase:{' '}
        <span className="font-bold text-ink">
          {totalCount} / 151 Pokémon indexados
        </span>{' '}
        en <code className="font-mono text-xs">pokemon_catalog</code>.
      </div>

      {preview.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {preview.map((pokemon) => (
            <article
              key={pokemon.id}
              className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-pixel text-[11px] text-ink-muted">
                    #{String(pokemon.id).padStart(3, '0')}
                  </span>
                  <h2 className="mt-0.5 text-lg font-extrabold text-ink">
                    {pokemon.name}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {pokemon.types_es.map((typeName) => (
                      <span
                        key={typeName}
                        className="rounded-md bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink"
                      >
                        {typeName}
                      </span>
                    ))}
                  </div>
                </div>

                <Image
                  src={pokemon.sprite_pixel}
                  alt={pokemon.name}
                  width={72}
                  height={72}
                  className="pixel-art h-18 w-18 shrink-0 rounded-xl bg-surface-muted p-1"
                />
              </div>

              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                {pokemon.description_es}
              </p>
            </article>
          ))}
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-surface p-6 text-center text-sm text-ink-muted">
          No se pudo cargar la vista previa del catálogo ahora mismo. Comprueba tu conexión e inténtalo de nuevo.
        </div>
      )}
    </PageContainer>
  );
}
