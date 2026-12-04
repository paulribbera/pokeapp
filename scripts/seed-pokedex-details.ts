import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

interface PokeApiMoveEntry {
  move: { name: string; url: string };
  version_group_details: Array<{
    level_learned_at: number;
    move_learn_method: { name: string };
    version_group: { name: string };
  }>;
}

interface PokeApiPokemonDetail {
  id: number;
  game_indices: Array<{ version: { name: string } }>;
  moves: PokeApiMoveEntry[];
}

interface PokeApiMoveResponse {
  name: string;
  names: Array<{ language: { name: string }; name: string }>;
}

export interface SeededMoveEntry {
  slug: string;
  nameEs: string;
  method: 'level-up' | 'machine' | 'tutor' | 'egg' | 'other';
  level: number;
}

const VERSION_TO_GEN: Record<string, string> = {
  red: 'Gen I',
  blue: 'Gen I',
  yellow: 'Gen I',
  'red-blue': 'Gen I',
  'red-green-japan': 'Gen I',
  'blue-japan': 'Gen I',
  'yellow-japan': 'Gen I',
  gold: 'Gen II',
  silver: 'Gen II',
  crystal: 'Gen II',
  'gold-silver': 'Gen II',
  ruby: 'Gen III',
  sapphire: 'Gen III',
  emerald: 'Gen III',
  firered: 'Gen III',
  leafgreen: 'Gen III',
  'ruby-sapphire': 'Gen III',
  'firered-leafgreen': 'Gen III',
  colosseum: 'Gen III',
  xd: 'Gen III',
  diamond: 'Gen IV',
  pearl: 'Gen IV',
  platinum: 'Gen IV',
  heartgold: 'Gen IV',
  soulsilver: 'Gen IV',
  'diamond-pearl': 'Gen IV',
  'heartgold-soulsilver': 'Gen IV',
  black: 'Gen V',
  white: 'Gen V',
  'black-2': 'Gen V',
  'white-2': 'Gen V',
  'black-white': 'Gen V',
  'black-2-white-2': 'Gen V',
  x: 'Gen VI',
  y: 'Gen VI',
  'omega-ruby': 'Gen VI',
  'alpha-sapphire': 'Gen VI',
  'x-y': 'Gen VI',
  'omega-ruby-alpha-sapphire': 'Gen VI',
  sun: 'Gen VII',
  moon: 'Gen VII',
  'ultra-sun': 'Gen VII',
  'ultra-moon': 'Gen VII',
  'lets-go-pikachu': 'Gen VII',
  'lets-go-eevee': 'Gen VII',
  'sun-moon': 'Gen VII',
  'ultra-sun-ultra-moon': 'Gen VII',
  'lets-go-pikachu-lets-go-eevee': 'Gen VII',
  sword: 'Gen VIII',
  shield: 'Gen VIII',
  'brilliant-diamond': 'Gen VIII',
  'shining-pearl': 'Gen VIII',
  'legends-arceus': 'Gen VIII',
  'sword-shield': 'Gen VIII',
  'brilliant-diamond-and-shining-pearl': 'Gen VIII',
  'the-isle-of-armor': 'Gen VIII',
  'the-crown-tundra': 'Gen VIII',
  scarlet: 'Gen IX',
  violet: 'Gen IX',
  'scarlet-violet': 'Gen IX',
  'the-teal-mask': 'Gen IX',
  'the-indigo-disk': 'Gen IX',
};

const GEN_ORDER = [
  'Gen I',
  'Gen II',
  'Gen III',
  'Gen IV',
  'Gen V',
  'Gen VI',
  'Gen VII',
  'Gen VIII',
  'Gen IX',
];

const METHOD_PRIORITY: Record<SeededMoveEntry['method'], number> = {
  'level-up': 1,
  machine: 2,
  tutor: 3,
  egg: 4,
  other: 5,
};

function normalizeMethod(raw: string): SeededMoveEntry['method'] {
  if (raw === 'level-up') return 'level-up';
  if (raw === 'machine') return 'machine';
  if (raw === 'tutor') return 'tutor';
  if (raw === 'egg') return 'egg';
  return 'other';
}

function formatFallbackMoveName(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

async function fetchJsonWithRetry<T>(url: string, retries = 3): Promise<T> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} en ${url}`);
      }
      return (await res.json()) as T;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw new Error(`Error al descargar ${url}`);
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      'Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env'
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log('Descargando movimientos y generaciones de los 151 Pokémon...');
  const total = 151;
  const pokemonDetails: PokeApiPokemonDetail[] = [];

  for (let start = 1; start <= total; start += 10) {
    const end = Math.min(total, start + 9);
    const ids = Array.from({ length: end - start + 1 }, (_, i) => start + i);
    const batch = await Promise.all(
      ids.map((id) =>
        fetchJsonWithRetry<PokeApiPokemonDetail>(
          `https://pokeapi.co/api/v2/pokemon/${id}`
        )
      )
    );
    pokemonDetails.push(...batch);
    console.log(`Pokémon procesados: ${end}/${total}`);
  }

  // Recopilar movimientos únicos para traducirlos al español una sola vez
  const uniqueMoveUrls = new Map<string, string>();
  for (const p of pokemonDetails) {
    for (const m of p.moves) {
      uniqueMoveUrls.set(m.move.name, m.move.url);
    }
  }

  console.log(
    `Descargando nombres en español de ${uniqueMoveUrls.size} movimientos únicos...`
  );

  const moveNamesEs = new Map<string, string>();
  const moveEntries = Array.from(uniqueMoveUrls.entries());

  for (let start = 0; start < moveEntries.length; start += 15) {
    const slice = moveEntries.slice(start, start + 15);
    await Promise.all(
      slice.map(async ([slug, url]) => {
        try {
          const data = await fetchJsonWithRetry<PokeApiMoveResponse>(url);
          const esName =
            data.names.find((n) => n.language.name === 'es')?.name ??
            data.names.find((n) => n.language.name === 'en')?.name ??
            formatFallbackMoveName(slug);
          moveNamesEs.set(slug, esName);
        } catch {
          moveNamesEs.set(slug, formatFallbackMoveName(slug));
        }
      })
    );
    if ((start + 15) % 150 === 0 || start + 15 >= moveEntries.length) {
      console.log(
        `Movimientos traducidos: ${Math.min(start + 15, moveEntries.length)}/${moveEntries.length}`
      );
    }
  }

  console.log('Actualizando generaciones y movimientos en Supabase...');

  for (let start = 0; start < pokemonDetails.length; start += 15) {
    const slice = pokemonDetails.slice(start, start + 15);

    await Promise.all(
      slice.map(async (p) => {
        const genSet = new Set<string>(['Gen I']);

        for (const gi of p.game_indices) {
          const mapped = VERSION_TO_GEN[gi.version.name];
          if (mapped) genSet.add(mapped);
        }

        const moves: SeededMoveEntry[] = p.moves.map((m) => {
          let bestMethod: SeededMoveEntry['method'] = 'other';
          let bestLevel = 0;

          for (const d of m.version_group_details) {
            const mappedGen = VERSION_TO_GEN[d.version_group.name];
            if (mappedGen) genSet.add(mappedGen);

            const method = normalizeMethod(d.move_learn_method.name);
            if (METHOD_PRIORITY[method] < METHOD_PRIORITY[bestMethod]) {
              bestMethod = method;
              bestLevel = d.level_learned_at;
            } else if (
              method === bestMethod &&
              method === 'level-up' &&
              d.level_learned_at > 0 &&
              (bestLevel === 0 || d.level_learned_at < bestLevel)
            ) {
              bestLevel = d.level_learned_at;
            }
          }

          return {
            slug: m.move.name,
            nameEs:
              moveNamesEs.get(m.move.name) ??
              formatFallbackMoveName(m.move.name),
            method: bestMethod,
            level: bestLevel,
          };
        });

        moves.sort((a, b) => {
          const prio = METHOD_PRIORITY[a.method] - METHOD_PRIORITY[b.method];
          if (prio !== 0) return prio;
          if (a.method === 'level-up' && a.level !== b.level) {
            return a.level - b.level;
          }
          return a.nameEs.localeCompare(b.nameEs, 'es');
        });

        const generations = GEN_ORDER.filter((g) => genSet.has(g));

        const { error } = await supabase
          .from('pokemon_catalog')
          .update({ generations, moves })
          .eq('id', p.id);

        if (error) {
          throw new Error(`Error actualizando Pokémon #${p.id}: ${error.message}`);
        }
      })
    );
  }

  console.log('Enriquecimiento completado para los 151 Pokémon.');
}

main().catch((err) => {
  console.error('Error en seed-pokedex-details:', err);
  process.exit(1);
});
