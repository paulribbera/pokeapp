import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const TYPE_ES: Record<string, string> = {
  normal: 'Normal',
  fire: 'Fuego',
  water: 'Agua',
  electric: 'Eléctrico',
  grass: 'Planta',
  ice: 'Hielo',
  fighting: 'Lucha',
  poison: 'Veneno',
  ground: 'Tierra',
  flying: 'Volador',
  psychic: 'Psíquico',
  bug: 'Bicho',
  rock: 'Roca',
  ghost: 'Fantasma',
  dragon: 'Dragón',
  dark: 'Siniestro',
  steel: 'Acero',
  fairy: 'Hada',
};

interface PokeApiPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: Array<{ slot: number; type: { name: string } }>;
  stats: Array<{ base_stat: number; stat: { name: string } }>;
  sprites: {
    front_default: string | null;
    front_shiny: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
      };
    };
  };
  cries?: {
    latest?: string | null;
    legacy?: string | null;
  };
}

interface PokeApiSpecies {
  id: number;
  name: string;
  color: { name: string } | null;
  habitat: { name: string } | null;
  shape: { name: string } | null;
  is_legendary: boolean;
  is_mythical: boolean;
  evolves_from_species: { name: string; url: string } | null;
  evolution_chain: { url: string };
  names: Array<{ language: { name: string }; name: string }>;
  genera: Array<{ language: { name: string }; genus: string }>;
  flavor_text_entries: Array<{
    flavor_text: string;
    language: { name: string };
    version: { name: string };
  }>;
}

interface EvolutionNode {
  species: { name: string; url: string };
  evolves_to: EvolutionNode[];
}

interface EvolutionChainResponse {
  id: number;
  chain: EvolutionNode;
}

interface PokemonCatalogRow {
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
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythical';
  is_legendary: boolean;
  is_mythical: boolean;
  description_es: string;
  genus_es: string | null;
  sprite_pixel: string;
  sprite_shiny: string | null;
  sprite_artwork: string | null;
  cry_url: string | null;
  generation: number;
}

function extractIdFromUrl(url: string): number {
  const parts = url.replace(/\/+$/, '').split('/');
  return Number(parts[parts.length - 1]);
}

function cleanText(text: string): string {
  return text.replace(/[\f\n\r]+/g, ' ').replace(/\s+/g, ' ').trim();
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
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
  throw new Error(`No se pudo obtener ${url}`);
}

function computeKantoEvolutionInfo(chain: EvolutionNode): Map<
  number,
  { stage: number; isFullyEvolved: boolean }
> {
  const result = new Map<number, { stage: number; isFullyEvolved: boolean }>();

  function walk(node: EvolutionNode, kantoStage: number) {
    const id = extractIdFromUrl(node.species.url);
    const kantoChildren = node.evolves_to.filter(
      (child) => extractIdFromUrl(child.species.url) <= 151
    );

    if (id <= 151) {
      const stage = Math.min(3, Math.max(1, kantoStage));
      result.set(id, {
        stage,
        isFullyEvolved: kantoChildren.length === 0,
      });
      for (const child of node.evolves_to) {
        walk(child, stage + 1);
      }
    } else {
      // Si hay un pre-evolucionado de Gen 2+ (ej. Pichu -> Pikachu), Pikachu empieza en fase 1 en Kanto
      for (const child of node.evolves_to) {
        walk(child, kantoStage);
      }
    }
  }

  walk(chain, 1);
  return result;
}

function determineRarity(params: {
  isMythical: boolean;
  isLegendary: boolean;
  baseStatTotal: number;
  isFullyEvolved: boolean;
  evolutionStage: number;
}): PokemonCatalogRow['rarity'] {
  if (params.isMythical) return 'mythical';
  if (params.isLegendary) return 'legendary';
  if (params.baseStatTotal >= 500) return 'epic';
  if (params.isFullyEvolved || params.baseStatTotal >= 420) return 'rare';
  if (params.evolutionStage >= 2 || params.baseStatTotal >= 340) {
    return 'uncommon';
  }
  return 'common';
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

  const chainCache = new Map<
    number,
    Map<number, { stage: number; isFullyEvolved: boolean }>
  >();

  const rows: PokemonCatalogRow[] = [];
  const total = 151;
  const batchSize = 8;

  console.log('Descargando los 151 Pokémon de Kanto desde PokéAPI...');

  for (let start = 1; start <= total; start += batchSize) {
    const end = Math.min(total, start + batchSize - 1);
    const ids = Array.from({ length: end - start + 1 }, (_, i) => start + i);

    const batchRows = await Promise.all(
      ids.map(async (id) => {
        const [pokemon, species] = await Promise.all([
          fetchJsonWithRetry<PokeApiPokemon>(
            `https://pokeapi.co/api/v2/pokemon/${id}`
          ),
          fetchJsonWithRetry<PokeApiSpecies>(
            `https://pokeapi.co/api/v2/pokemon-species/${id}`
          ),
        ]);

        const chainId = extractIdFromUrl(species.evolution_chain.url);
        let chainInfo = chainCache.get(chainId);
        if (!chainInfo) {
          const chainData = await fetchJsonWithRetry<EvolutionChainResponse>(
            species.evolution_chain.url
          );
          chainInfo = computeKantoEvolutionInfo(chainData.chain);
          chainCache.set(chainId, chainInfo);
        }

        const evo = chainInfo.get(id) ?? { stage: 1, isFullyEvolved: true };
        const rawPreId = species.evolves_from_species
          ? extractIdFromUrl(species.evolves_from_species.url)
          : null;
        const evolvesFromId = rawPreId && rawPreId <= 151 ? rawPreId : null;

        const sortedTypes = [...pokemon.types]
          .sort((a, b) => a.slot - b.slot)
          .map((t) => t.type.name);
        const typesEs = sortedTypes.map((t) => TYPE_ES[t] ?? t);

        const statsMap = new Map(
          pokemon.stats.map((s) => [s.stat.name, s.base_stat])
        );
        const hp = statsMap.get('hp') ?? 0;
        const attack = statsMap.get('attack') ?? 0;
        const defense = statsMap.get('defense') ?? 0;
        const spAttack = statsMap.get('special-attack') ?? 0;
        const spDefense = statsMap.get('special-defense') ?? 0;
        const speed = statsMap.get('speed') ?? 0;
        const baseStatTotal =
          hp + attack + defense + spAttack + spDefense + speed;

        const displayName =
          species.names.find((n) => n.language.name === 'es')?.name ??
          species.names.find((n) => n.language.name === 'en')?.name ??
          pokemon.name;

        const genusEs =
          species.genera.find((g) => g.language.name === 'es')?.genus ??
          species.genera.find((g) => g.language.name === 'en')?.genus ??
          null;

        const esEntries = species.flavor_text_entries.filter(
          (e) => e.language.name === 'es'
        );
        const enEntries = species.flavor_text_entries.filter(
          (e) => e.language.name === 'en'
        );
        const chosenFlavor =
          esEntries[esEntries.length - 1]?.flavor_text ??
          enEntries[enEntries.length - 1]?.flavor_text ??
          'Pokémon originario de la región de Kanto.';

        const spritePixel =
          pokemon.sprites.front_default ??
          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

        const row: PokemonCatalogRow = {
          id,
          slug: pokemon.name,
          name: displayName,
          types: sortedTypes,
          types_es: typesEs,
          habitat: species.habitat?.name ?? null,
          color: species.color?.name ?? null,
          shape: species.shape?.name ?? null,
          evolution_stage: evo.stage,
          evolution_chain_id: chainId,
          evolves_from_id: evolvesFromId,
          is_fully_evolved: evo.isFullyEvolved,
          height_dm: pokemon.height,
          weight_hg: pokemon.weight,
          base_stat_total: baseStatTotal,
          hp,
          attack,
          defense,
          sp_attack: spAttack,
          sp_defense: spDefense,
          speed,
          rarity: determineRarity({
            isMythical: species.is_mythical,
            isLegendary: species.is_legendary,
            baseStatTotal,
            isFullyEvolved: evo.isFullyEvolved,
            evolutionStage: evo.stage,
          }),
          is_legendary: species.is_legendary,
          is_mythical: species.is_mythical,
          description_es: cleanText(chosenFlavor),
          genus_es: genusEs,
          sprite_pixel: spritePixel,
          sprite_shiny: pokemon.sprites.front_shiny ?? null,
          sprite_artwork:
            pokemon.sprites.other?.['official-artwork']?.front_default ?? null,
          cry_url: pokemon.cries?.latest ?? pokemon.cries?.legacy ?? null,
          generation: 1,
        };

        return row;
      })
    );

    rows.push(...batchRows);
    console.log(`Procesados ${end}/${total} Pokémon...`);
  }

  rows.sort((a, b) => a.id - b.id);

  console.log('Insertando/actualizando catálogo en Supabase...');
  const { error } = await supabase
    .from('pokemon_catalog')
    .upsert(rows, { onConflict: 'id' });

  if (error) {
    throw new Error(`Error en upsert de Supabase: ${error.message}`);
  }

  const { count, error: countError } = await supabase
    .from('pokemon_catalog')
    .select('id', { count: 'exact', head: true });

  if (countError) {
    throw new Error(`Error verificando conteo: ${countError.message}`);
  }

  console.log(`Seed completado. Total en pokemon_catalog: ${count} Pokémon.`);
}

main().catch((err) => {
  console.error('Error en seed-kanto:', err);
  process.exit(1);
});
