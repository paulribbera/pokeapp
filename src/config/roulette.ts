import type { PokemonRarity } from '@/types/pokemon';

/**
 * Configuración de la Ruleta Pokéball (economía virtual, sin dinero real).
 * Las probabilidades se muestran al usuario antes de tirar (ver /legal/terminos §7).
 * Los pesos de cada bola deben sumar 100.
 */
export type BallId = 'poke' | 'super' | 'ultra' | 'master';

export interface BallConfig {
  id: BallId;
  name: string;
  description: string;
  /** Si es true, cuesta 1 tirada y, sin tiradas, se paga con Pokécuartos. */
  acceptsTicket: boolean;
  /** Precio en Pokécuartos. */
  pokecuartosCost: number;
  /** Probabilidad (%) de cada rareza. */
  odds: Record<PokemonRarity, number>;
  /** Probabilidad (%) de que el Pokémon salga shiny. */
  shinyChance: number;
  locked: boolean;
  lockedReason?: string;
  /** Colores de la bola para la interfaz [superior, banda]. */
  colors: [string, string];
}

export const RARITY_ORDER: PokemonRarity[] = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'mythical',
];

export const RARITY_META: Record<
  PokemonRarity,
  { label: string; color: string; badge: string }
> = {
  common: {
    label: 'Común',
    color: '#94a3b8',
    badge: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  },
  uncommon: {
    label: 'Poco común',
    color: '#22c55e',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  rare: {
    label: 'Raro',
    color: '#3b82f6',
    badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  },
  epic: {
    label: 'Épico',
    color: '#a855f7',
    badge: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
  },
  legendary: {
    label: 'Legendario',
    color: '#f59e0b',
    badge: 'bg-amber-400/20 text-amber-700 dark:text-amber-300',
  },
  mythical: {
    label: 'Mítico',
    color: '#ec4899',
    badge: 'bg-pink-500/15 text-pink-700 dark:text-pink-300',
  },
};

export const BALLS: BallConfig[] = [
  {
    id: 'poke',
    name: 'Poké Ball',
    description: 'La clásica. Ideal para empezar tu colección.',
    acceptsTicket: true,
    pokecuartosCost: 100,
    odds: { common: 55, uncommon: 27, rare: 15, epic: 3, legendary: 0, mythical: 0 },
    shinyChance: 1,
    locked: false,
    colors: ['#e3350d', '#1f2937'],
  },
  {
    id: 'super',
    name: 'Super Ball',
    description: 'Mejores probabilidades de raros y épicos.',
    acceptsTicket: false,
    pokecuartosCost: 250,
    odds: { common: 30, uncommon: 32, rare: 28, epic: 9, legendary: 1, mythical: 0 },
    shinyChance: 1.25,
    locked: false,
    colors: ['#2563eb', '#dc2626'],
  },
  {
    id: 'ultra',
    name: 'Ultra Ball',
    description: 'Para cazadores serios: legendarios y Mew posibles.',
    acceptsTicket: false,
    pokecuartosCost: 600,
    odds: { common: 8, uncommon: 22, rare: 40, epic: 25, legendary: 4, mythical: 1 },
    shinyChance: 2,
    locked: false,
    colors: ['#1f2937', '#facc15'],
  },
  {
    id: 'master',
    name: 'Master Ball',
    description: 'Garantiza un Pokémon legendario o mítico.',
    acceptsTicket: false,
    pokecuartosCost: 0,
    odds: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 80, mythical: 20 },
    shinyChance: 5,
    locked: true,
    lockedReason: 'Se consigue en el Reto de Gimnasios (próximamente).',
    colors: ['#7c3aed', '#ec4899'],
  },
];

/** Caramelos que da un Pokémon repetido según su rareza (se usarán para evolucionar). */
export const DUPLICATE_CANDY_REWARD: Record<PokemonRarity, number> = {
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 5,
  legendary: 10,
  mythical: 15,
};

/** Un shiny repetido (que ya tenías shiny) da este multiplicador de caramelos. */
export const SHINY_DUPLICATE_MULTIPLIER = 2;

export function getBall(id: string): BallConfig | undefined {
  return BALLS.find((b) => b.id === id);
}

export type SpinPayment = 'ticket' | 'pokecuartos';

/** Decide cómo se paga una tirada con el saldo actual, o null si no alcanza. */
export function resolvePayment(
  ball: BallConfig,
  balance: { pokeballTickets: number; pokecuartos: number }
): SpinPayment | null {
  if (ball.locked) return null;
  if (ball.acceptsTicket && balance.pokeballTickets > 0) return 'ticket';
  if (balance.pokecuartos >= ball.pokecuartosCost) return 'pokecuartos';
  return null;
}
