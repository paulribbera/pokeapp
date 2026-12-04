import type { PokemonCatalog } from '@/types/pokemon';

export const POKEDEX_PAGE_SIZE = 9;

export type PokedexSortOption =
  | 'id-asc'
  | 'id-desc'
  | 'type-asc'
  | 'size-desc'
  | 'size-asc';

export type PokedexSizeFilter = 'all' | 'small' | 'medium' | 'large';

export const DEFAULT_POKEDEX_SORT: PokedexSortOption = 'id-asc';

export const KANTO_TYPES_ES = [
  'Acero',
  'Agua',
  'Bicho',
  'Dragón',
  'Eléctrico',
  'Fantasma',
  'Fuego',
  'Hada',
  'Hielo',
  'Lucha',
  'Normal',
  'Planta',
  'Psíquico',
  'Roca',
  'Tierra',
  'Veneno',
  'Volador',
] as const;

export const TYPE_BADGE_CLASSES: Record<string, string> = {
  Acero: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  Agua: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  Bicho: 'bg-lime-500/15 text-lime-700 dark:text-lime-300',
  Dragón: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  Eléctrico: 'bg-amber-400/20 text-amber-700 dark:text-amber-300',
  Fantasma: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
  Fuego: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  Hada: 'bg-pink-500/15 text-pink-700 dark:text-pink-300',
  Hielo: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
  Lucha: 'bg-red-600/15 text-red-700 dark:text-red-300',
  Normal: 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300',
  Planta: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  Psíquico: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300',
  Roca: 'bg-stone-500/15 text-stone-700 dark:text-stone-300',
  Tierra: 'bg-yellow-700/15 text-yellow-800 dark:text-yellow-300',
  Veneno: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
  Volador: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
};

export interface PokedexFilterCriteria {
  query: string;
  type: string;
  size: PokedexSizeFilter;
  sort: PokedexSortOption;
}

export type PokedexListItem = Pick<
  PokemonCatalog,
  | 'id'
  | 'slug'
  | 'name'
  | 'types'
  | 'types_es'
  | 'height_dm'
  | 'weight_hg'
  | 'base_stat_total'
  | 'hp'
  | 'attack'
  | 'defense'
  | 'sp_attack'
  | 'sp_defense'
  | 'speed'
  | 'rarity'
  | 'description_es'
  | 'genus_es'
  | 'sprite_pixel'
  | 'sprite_shiny'
  | 'sprite_artwork'
  | 'cry_url'
  | 'generations'
>;

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesSizeFilter(
  heightDm: number,
  size: PokedexSizeFilter
): boolean {
  switch (size) {
    case 'small':
      return heightDm < 8;
    case 'medium':
      return heightDm >= 8 && heightDm <= 15;
    case 'large':
      return heightDm > 15;
    default:
      return true;
  }
}

export function filterAndSortPokemon<T extends PokedexListItem>(
  list: readonly T[],
  criteria: PokedexFilterCriteria
): T[] {
  const normalizedQuery = normalizeSearch(criteria.query);
  const numericQuery = normalizedQuery.replace(/^#/, '');
  const isNumericSearch = /^\d+$/.test(numericQuery);
  const parsedNumber = isNumericSearch ? Number(numericQuery) : null;

  const filtered = list.filter((pokemon) => {
    if (criteria.type !== 'all' && !pokemon.types_es.includes(criteria.type)) {
      return false;
    }

    if (!matchesSizeFilter(pokemon.height_dm, criteria.size)) {
      return false;
    }

    if (!normalizedQuery) return true;

    const normalizedName = normalizeSearch(pokemon.name);
    const paddedId = String(pokemon.id).padStart(3, '0');
    const rawId = String(pokemon.id);

    if (isNumericSearch) {
      return (
        rawId.includes(numericQuery) ||
        paddedId.includes(numericQuery) ||
        pokemon.id === parsedNumber
      );
    }

    return (
      normalizedName.includes(normalizedQuery) ||
      pokemon.slug.includes(normalizedQuery)
    );
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sort) {
      case 'id-desc':
        return b.id - a.id;
      case 'type-asc': {
        const typeA = a.types_es[0] ?? '';
        const typeB = b.types_es[0] ?? '';
        const cmp = typeA.localeCompare(typeB, 'es');
        return cmp !== 0 ? cmp : a.id - b.id;
      }
      case 'size-desc':
        return b.height_dm !== a.height_dm
          ? b.height_dm - a.height_dm
          : a.id - b.id;
      case 'size-asc':
        return a.height_dm !== b.height_dm
          ? a.height_dm - b.height_dm
          : a.id - b.id;
      case 'id-asc':
      default:
        return a.id - b.id;
    }
  });
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
}

export function paginatePokemon<T>(
  list: readonly T[],
  requestedPage: number,
  pageSize = POKEDEX_PAGE_SIZE
): PaginatedResult<T> {
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const startOffset = (page - 1) * pageSize;
  const items = list.slice(startOffset, startOffset + pageSize);

  return {
    items,
    page,
    totalPages,
    totalItems,
    startIndex: totalItems === 0 ? 0 : startOffset + 1,
    endIndex: startOffset + items.length,
  };
}

export function formatHeightMeters(heightDm: number): string {
  return `${(heightDm / 10).toFixed(1)} m`;
}

export function formatWeightKg(weightHg: number): string {
  return `${(weightHg / 10).toFixed(1)} kg`;
}
