import { cacheLife } from 'next/cache';
import { createSupabasePublicClient } from '@/lib/supabase/public';
import type { WordlePokemon } from './compare';

/** Catálogo con los atributos que usa PokéWordle (datos públicos), cacheado. */
export async function getWordleCatalog(): Promise<WordlePokemon[]> {
  'use cache';
  cacheLife('hours');

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from('pokemon_catalog')
    .select('id, name, types_es, habitat, color, evolution_stage, height_dm, weight_hg, sprite_pixel')
    .order('id', { ascending: true });

  if (error || !data) throw new Error('No se pudo cargar el catálogo de PokéWordle');
  return data as WordlePokemon[];
}
