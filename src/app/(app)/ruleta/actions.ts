'use server';

import { randomInt } from 'node:crypto';
import { getBall, RARITY_ORDER } from '@/config/roulette';
import { getRouletteCatalog, type RoulettePokemon } from '@/lib/roulette/catalog';
import type { PokemonRarity } from '@/types/pokemon';

export type SpinResponse =
  | {
      ok: true;
      ballId: string;
      rarity: PokemonRarity;
      shiny: boolean;
      pokemon: RoulettePokemon;
    }
  | { ok: false; error: string };

/** Escala de precisión para elegir con enteros (0,01 %). */
const PRECISION = 100;

/**
 * Genera el resultado de una tirada en el servidor con aleatoriedad criptográfica.
 * El cobro y la entrega se aplican en el cliente para el modo invitado; con cuentas
 * se moverá a una transacción en Supabase.
 */
export async function spinRoulette(ballId: string): Promise<SpinResponse> {
  const ball = getBall(ballId);
  if (!ball) return { ok: false, error: 'Esa Pokéball no existe.' };
  if (ball.locked) return { ok: false, error: 'Esa Pokéball aún está bloqueada.' };

  let catalog: RoulettePokemon[];
  try {
    catalog = await getRouletteCatalog();
  } catch {
    return { ok: false, error: 'No se pudo conectar con la Pokédex. Inténtalo de nuevo.' };
  }

  // 1) Rareza según las probabilidades publicadas (solo rarezas con Pokémon disponibles).
  const candidates = RARITY_ORDER.filter(
    (r) => ball.odds[r] > 0 && catalog.some((p) => p.rarity === r)
  );
  const weights = candidates.map((r) => Math.round(ball.odds[r] * PRECISION));
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return { ok: false, error: 'Configuración de la ruleta no válida.' };

  let roll = randomInt(total);
  let rarity = candidates[candidates.length - 1];
  for (let i = 0; i < candidates.length; i++) {
    if (roll < weights[i]) {
      rarity = candidates[i];
      break;
    }
    roll -= weights[i];
  }

  // 2) Pokémon uniforme dentro de esa rareza.
  const pool = catalog.filter((p) => p.rarity === rarity);
  const pokemon = pool[randomInt(pool.length)];

  // 3) Shiny.
  const shiny = randomInt(100 * PRECISION) < Math.round(ball.shinyChance * PRECISION);

  return { ok: true, ballId: ball.id, rarity, shiny, pokemon };
}
