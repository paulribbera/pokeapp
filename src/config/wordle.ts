/**
 * Configuración de PokéWordle (adivina el Pokémon por sus atributos).
 * Las recompensas son elementos virtuales sin valor económico.
 */

/** Zona horaria en la que cambia el reto diario. */
export const WORDLE_TIMEZONE = 'Europe/Madrid';

/** Día 1 del reto diario (#1). */
export const WORDLE_EPOCH = '2026-01-01';

export const WORDLE_REWARDS = {
  daily: {
    /** Pokécuartos: base menos penalización por intento extra, con mínimo. */
    pokecuartosBase: 300,
    pokecuartosPerExtraAttempt: 25,
    pokecuartosMin: 50,
    tickets: 1,
    xp: 50,
    /** Cada N días de racha se gana una tirada extra. */
    streakBonusEvery: 7,
    streakBonusTickets: 1,
  },
  infinite: {
    pokecuartosBase: 60,
    pokecuartosPerExtraAttempt: 5,
    pokecuartosMin: 10,
    xp: 10,
  },
} as const;

export function wordlePokecuartos(mode: 'daily' | 'infinite', attempts: number): number {
  const r = WORDLE_REWARDS[mode];
  return Math.max(r.pokecuartosMin, r.pokecuartosBase - r.pokecuartosPerExtraAttempt * (attempts - 1));
}

export const HABITAT_LABELS: Record<string, string> = {
  mountain: 'Montaña',
  grassland: 'Pradera',
  'waters-edge': 'Orilla',
  forest: 'Bosque',
  'rough-terrain': 'Terreno agreste',
  cave: 'Cueva',
  urban: 'Ciudad',
  sea: 'Mar',
  rare: 'Lugar raro',
};

export const COLOR_LABELS: Record<string, string> = {
  red: 'Rojo',
  green: 'Verde',
  blue: 'Azul',
  yellow: 'Amarillo',
  white: 'Blanco',
  brown: 'Marrón',
  purple: 'Morado',
  pink: 'Rosa',
  gray: 'Gris',
  black: 'Negro',
};

export const WORDLE_COLUMNS = [
  { key: 'type1', label: 'Tipo 1' },
  { key: 'type2', label: 'Tipo 2' },
  { key: 'habitat', label: 'Hábitat' },
  { key: 'color', label: 'Color' },
  { key: 'stage', label: 'Fase evolutiva' },
  { key: 'height', label: 'Altura' },
  { key: 'weight', label: 'Peso' },
] as const;
