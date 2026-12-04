export type PokemonRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythical';

export type PokemonMoveMethod =
  | 'level-up'
  | 'machine'
  | 'tutor'
  | 'egg'
  | 'other';

export interface PokemonMoveEntry {
  slug: string;
  nameEs: string;
  method: PokemonMoveMethod;
  level: number;
}

export interface PokemonCatalog {
  id: number;
  slug: string;
  name: string;
  types: string[];
  types_es: string[];
  habitat: string | null;
  color: string | null;
  shape: string | null;
  evolution_stage: number;
  evolution_chain_id: number | null;
  evolves_from_id: number | null;
  is_fully_evolved: boolean;
  height_dm: number;
  weight_hg: number;
  base_stat_total: number;
  hp: number;
  attack: number;
  defense: number;
  sp_attack: number;
  sp_defense: number;
  speed: number;
  rarity: PokemonRarity;
  is_legendary: boolean;
  is_mythical: boolean;
  description_es: string;
  genus_es: string | null;
  sprite_pixel: string;
  sprite_shiny: string | null;
  sprite_artwork: string | null;
  cry_url: string | null;
  generation: number;
  generations?: string[];
  moves?: PokemonMoveEntry[];
}
