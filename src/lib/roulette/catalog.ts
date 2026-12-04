import { cacheLife } from 'next/cache';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import type { PokemonCatalog } from '@/types/pokemon';

export type RoulettePokemon = Pick<
  PokemonCatalog,
  'id' | 'name' | 'rarity' | 'types_es' | 'sprite_pixel' | 'sprite_shiny'
>;

/** Catálogo mínimo para la ruleta, cacheado en el servidor. */
export async function getRouletteCatalog(): Promise<RoulettePokemon[]> {
  'use cache';
  cacheLife('hours');

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from('pokemon_catalog')
    .select('id, name, rarity, types_es, sprite_pixel, sprite_shiny')
    .order('id', { ascending: true });

  if (error || !data) {
    throw new Error('No se pudo cargar el catálogo de la ruleta');
  }
  return data as RoulettePokemon[];
}
