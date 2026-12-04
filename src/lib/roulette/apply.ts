import {
  DUPLICATE_CANDY_REWARD,
  SHINY_DUPLICATE_MULTIPLIER,
  type BallConfig,
  type SpinPayment,
} from '@/config/roulette';
import type { PokemonRarity } from '@/types/pokemon';
import type { TrainerState } from '@/types/trainer';

export interface SpinOutcome {
  isNew: boolean;
  isNewShiny: boolean;
  candiesEarned: number;
}

/**
 * Cobra la tirada y entrega el Pokémon. Si ya lo tenías, recibes caramelos;
 * si sale shiny y no lo tenías shiny, se añade a tu colección shiny.
 */
export function applySpinResult(
  prev: TrainerState,
  ball: BallConfig,
  payment: SpinPayment,
  result: { pokemonId: number; rarity: PokemonRarity; shiny: boolean }
): { next: TrainerState; outcome: SpinOutcome } {
  const isNew = !prev.unlockedPokemonIds.includes(result.pokemonId);
  const isNewShiny = result.shiny && !prev.shinyPokemonIds.includes(result.pokemonId);

  let candiesEarned = 0;
  if (!isNew && !isNewShiny) {
    candiesEarned = DUPLICATE_CANDY_REWARD[result.rarity];
    if (result.shiny) candiesEarned *= SHINY_DUPLICATE_MULTIPLIER;
  }

  const next: TrainerState = {
    ...prev,
    pokeballTickets: Math.max(0, prev.pokeballTickets - (payment === 'ticket' ? 1 : 0)),
    pokecuartos: Math.max(
      0,
      prev.pokecuartos - (payment === 'pokecuartos' ? ball.pokecuartosCost : 0)
    ),
    candies: prev.candies + candiesEarned,
    totalSpins: prev.totalSpins + 1,
    unlockedPokemonIds: isNew
      ? [...prev.unlockedPokemonIds, result.pokemonId].sort((a, b) => a - b)
      : prev.unlockedPokemonIds,
    shinyPokemonIds: isNewShiny
      ? [...prev.shinyPokemonIds, result.pokemonId].sort((a, b) => a - b)
      : prev.shinyPokemonIds,
  };

  return { next, outcome: { isNew, isNewShiny, candiesEarned } };
}
