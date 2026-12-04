'use server';

import { randomInt } from 'node:crypto';
import { getWordleCatalog } from '@/lib/wordle/catalog';
import { compareGuess, type WordlePokemon, type WordleRow } from '@/lib/wordle/compare';
import {
  createInfiniteToken,
  getDailyInfo,
  getDailyPokemonId,
  readInfiniteToken,
  type DailyInfo,
} from '@/lib/wordle/secret';

export interface RevealedPokemon {
  id: number;
  name: string;
  sprite: string;
}

export type GuessResponse =
  | { ok: true; row: WordleRow; answer: RevealedPokemon | null }
  | { ok: false; error: string; code?: 'day-changed' | 'invalid-game' };

const GENERIC_ERROR = 'No se pudo conectar con la Pokédex. Inténtalo de nuevo.';

async function loadCatalog(): Promise<WordlePokemon[] | null> {
  try {
    return await getWordleCatalog();
  } catch {
    return null;
  }
}

function reveal(p: WordlePokemon): RevealedPokemon {
  return { id: p.id, name: p.name, sprite: p.sprite_pixel };
}

function evaluate(catalog: WordlePokemon[], secretId: number, guessId: number): GuessResponse {
  const guess = catalog.find((p) => p.id === guessId);
  const secret = catalog.find((p) => p.id === secretId);
  if (!guess || !secret) return { ok: false, error: 'Ese Pokémon no está en la Pokédex de Kanto.' };
  const row = compareGuess(guess, secret);
  return { ok: true, row, answer: row.solved ? reveal(secret) : null };
}

/* ---------------- Reto diario ---------------- */

export async function getDailyStatus(): Promise<DailyInfo> {
  return getDailyInfo();
}

export async function guessDaily(date: string, guessId: number): Promise<GuessResponse> {
  if (!Number.isInteger(guessId)) return { ok: false, error: 'Intento no válido.' };
  const info = getDailyInfo();
  if (info.date !== date) {
    return { ok: false, error: '¡Ha empezado un nuevo reto diario!', code: 'day-changed' };
  }
  const catalog = await loadCatalog();
  if (!catalog) return { ok: false, error: GENERIC_ERROR };
  return evaluate(catalog, getDailyPokemonId(info.number), guessId);
}

/** Revela la solución del día al rendirse. */
export async function revealDaily(date: string): Promise<RevealedPokemon | null> {
  const info = getDailyInfo();
  if (info.date !== date) return null;
  const catalog = await loadCatalog();
  const secret = catalog?.find((p) => p.id === getDailyPokemonId(info.number));
  return secret ? reveal(secret) : null;
}

/* ---------------- Modo infinito ---------------- */

export async function newInfiniteGame(): Promise<string> {
  return createInfiniteToken(randomInt(1, 152));
}

export async function guessInfinite(token: string, guessId: number): Promise<GuessResponse> {
  if (!Number.isInteger(guessId)) return { ok: false, error: 'Intento no válido.' };
  const secretId = readInfiniteToken(token);
  if (!secretId) return { ok: false, error: 'Partida no válida. Empieza una nueva.', code: 'invalid-game' };
  const catalog = await loadCatalog();
  if (!catalog) return { ok: false, error: GENERIC_ERROR };
  return evaluate(catalog, secretId, guessId);
}

export async function revealInfinite(token: string): Promise<RevealedPokemon | null> {
  const secretId = readInfiniteToken(token);
  if (!secretId) return null;
  const catalog = await loadCatalog();
  const secret = catalog?.find((p) => p.id === secretId);
  return secret ? reveal(secret) : null;
}
