import { COLOR_LABELS, HABITAT_LABELS } from '@/config/wordle';
import type { PokemonCatalog } from '@/types/pokemon';

export type WordlePokemon = Pick<
  PokemonCatalog,
  | 'id'
  | 'name'
  | 'types_es'
  | 'habitat'
  | 'color'
  | 'evolution_stage'
  | 'height_dm'
  | 'weight_hg'
  | 'sprite_pixel'
>;

/** correct = coincide, partial = coincide en parte, wrong = no coincide. */
export type CellStatus = 'correct' | 'partial' | 'wrong';
/** Para atributos numéricos: el secreto es mayor (up) o menor (down). */
export type CellHint = 'up' | 'down' | null;

export interface WordleCell {
  value: string;
  status: CellStatus;
  hint: CellHint;
}

export interface WordleRow {
  pokemonId: number;
  name: string;
  sprite: string;
  cells: {
    type1: WordleCell;
    type2: WordleCell;
    habitat: WordleCell;
    color: WordleCell;
    stage: WordleCell;
    height: WordleCell;
    weight: WordleCell;
  };
  solved: boolean;
}

const NONE = 'Ninguno';

function numeric(guess: number, secret: number, value: string): WordleCell {
  if (guess === secret) return { value, status: 'correct', hint: null };
  return { value, status: 'wrong', hint: secret > guess ? 'up' : 'down' };
}

function plain(guess: string, secret: string, value: string): WordleCell {
  return { value, status: guess === secret ? 'correct' : 'wrong', hint: null };
}

/** Compara un intento con el Pokémon secreto. Se ejecuta solo en el servidor. */
export function compareGuess(guess: WordlePokemon, secret: WordlePokemon): WordleRow {
  const [g1, g2 = NONE] = guess.types_es;
  const [s1, s2 = NONE] = secret.types_es;

  const type1: WordleCell = {
    value: g1,
    status: g1 === s1 ? 'correct' : secret.types_es.includes(g1) ? 'partial' : 'wrong',
    hint: null,
  };
  const type2: WordleCell = {
    value: g2,
    status: g2 === s2 ? 'correct' : g2 !== NONE && secret.types_es.includes(g2) ? 'partial' : 'wrong',
    hint: null,
  };

  const habitat = guess.habitat ?? 'unknown';
  const color = guess.color ?? 'unknown';

  return {
    pokemonId: guess.id,
    name: guess.name,
    sprite: guess.sprite_pixel,
    cells: {
      type1,
      type2,
      habitat: plain(habitat, secret.habitat ?? 'unknown', HABITAT_LABELS[habitat] ?? 'Desconocido'),
      color: plain(color, secret.color ?? 'unknown', COLOR_LABELS[color] ?? 'Desconocido'),
      stage: numeric(guess.evolution_stage, secret.evolution_stage, `Fase ${guess.evolution_stage}`),
      height: numeric(guess.height_dm, secret.height_dm, `${(guess.height_dm / 10).toLocaleString('es-ES')} m`),
      weight: numeric(guess.weight_hg, secret.weight_hg, `${(guess.weight_hg / 10).toLocaleString('es-ES')} kg`),
    },
    solved: guess.id === secret.id,
  };
}
