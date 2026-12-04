import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto';
import { WORDLE_EPOCH, WORDLE_TIMEZONE } from '@/config/wordle';

/**
 * Utilidades SOLO de servidor: eligen el Pokémon diario y cifran las partidas
 * infinitas, para que la solución nunca llegue al navegador antes de tiempo.
 */
const TOTAL = 151;
const DAY_MS = 86_400_000;

function getSecret(): string {
  const secret = process.env.WORDLE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('Falta WORDLE_SECRET (mínimo 32 caracteres) en las variables de entorno');
  }
  return secret;
}

function madridParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: WORDLE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { y: get('year'), m: get('month'), d: get('day'), h: get('hour'), min: get('minute'), s: get('second') };
}

export interface DailyInfo {
  /** Fecha del reto en formato AAAA-MM-DD (hora de Madrid). */
  date: string;
  /** Número del reto (#1 = WORDLE_EPOCH). */
  number: number;
  /** Momento (ISO) en que empieza el siguiente reto. */
  nextResetAt: string;
}

export function getDailyInfo(now = new Date()): DailyInfo {
  const p = madridParts(now);
  const date = `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
  const dayIndex = Math.round((Date.UTC(p.y, p.m - 1, p.d) - Date.parse(`${WORDLE_EPOCH}T00:00:00Z`)) / DAY_MS);
  // Desfase de Madrid respecto a UTC en este momento, para calcular su próxima medianoche.
  const offset = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(now.getTime() / 1000) * 1000;
  const nextResetAt = new Date(Date.UTC(p.y, p.m - 1, p.d + 1) - offset).toISOString();
  return { date, number: dayIndex + 1, nextResetAt };
}

/**
 * Pokémon del día: permutación pseudoaleatoria de los 151 por ciclos, para que
 * no se repita ninguno hasta haber salido todos.
 */
export function getDailyPokemonId(dayNumber: number): number {
  const secret = getSecret();
  const dayIndex = Math.max(0, dayNumber - 1);
  const cycle = Math.floor(dayIndex / TOTAL);
  const ids = Array.from({ length: TOTAL }, (_, i) => i + 1);
  for (let i = ids.length - 1; i > 0; i--) {
    const h = createHmac('sha256', secret).update(`daily:${cycle}:${i}`).digest();
    const j = h.readUInt32BE(0) % (i + 1);
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids[dayIndex % TOTAL];
}

function tokenKey() {
  return createHash('sha256').update(`${getSecret()}:infinite`).digest();
}

/** Crea el token cifrado de una partida infinita con un Pokémon al azar. */
export function createInfiniteToken(pokemonId: number): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', tokenKey(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify({ id: pokemonId, t: Date.now() }), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
}

/** Descifra un token de partida infinita. Devuelve null si es inválido o manipulado. */
export function readInfiniteToken(token: string): number | null {
  try {
    const raw = Buffer.from(token, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', tokenKey(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const json = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8');
    const { id } = JSON.parse(json) as { id: number };
    return Number.isInteger(id) && id >= 1 && id <= TOTAL ? id : null;
  } catch {
    return null;
  }
}
