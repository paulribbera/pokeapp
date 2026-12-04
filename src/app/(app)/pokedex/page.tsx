import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { PokedexBrowser } from '@/components/pokedex/PokedexBrowser';
import type { PokedexListItem } from '@/lib/pokedex';
import { createSupabasePublicClient } from '@/lib/supabase/public';

async function getKantoPokedexCatalog(): Promise<PokedexListItem[]> {
  'use cache';
  cacheLife('hours');

  try {
    const supabase = createSupabasePublicClient();

    const { data, error } = await supabase
      .from('pokemon_catalog')
      .select(
        'id, slug, name, types, types_es, height_dm, weight_hg, base_stat_total, hp, attack, defense, sp_attack, sp_defense, speed, rarity, description_es, genus_es, sprite_pixel, sprite_shiny, sprite_artwork, cry_url, generations'
      )
      .order('id', { ascending: true });

    if (error || !data) return [];
    return data as PokedexListItem[];
  } catch {
    return [];
  }
}

export default async function PokedexPage() {
  const catalog = await getKantoPokedexCatalog();

  return (
    <PageContainer
      badge={`Kanto · ${catalog.length || 151} Pokémon`}
      title="Pokédex de Kanto"
      subtitle="Busca por nombre o número, despliega los filtros para ordenar por Pokédex, tipo o tamaño, y abre cualquier ficha para ver sprites Normal/Shiny, stats, grito y movimientos."
      headerActions={
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
        >
          Volver al Inicio
        </Link>
      }
    >
      {catalog.length > 0 ? (
        <PokedexBrowser initialPokemon={catalog} />
      ) : (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-surface p-6 text-center text-sm text-ink-muted">
          No se pudo cargar el catálogo de Kanto desde Supabase ahora mismo.
        </div>
      )}
    </PageContainer>
  );
}
