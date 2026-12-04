-- PokéApp Kanto (Gen 1) — Esquema inicial de base de datos
-- Tablas: profiles, pokemon_catalog, user_pokedex, daily_wordle, wordle_attempts, user_badges

-- Extensión para UUIDs si no está activa
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Catálogo de los 151 Pokémon de Kanto (solo lectura pública, escritura vía service_role)
CREATE TABLE IF NOT EXISTS public.pokemon_catalog (
  id INTEGER PRIMARY KEY CHECK (id BETWEEN 1 AND 151),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  types TEXT[] NOT NULL,
  types_es TEXT[] NOT NULL,
  habitat TEXT,
  color TEXT,
  shape TEXT,
  evolution_stage INTEGER NOT NULL DEFAULT 1 CHECK (evolution_stage BETWEEN 1 AND 3),
  evolution_chain_id INTEGER,
  evolves_from_id INTEGER,
  is_fully_evolved BOOLEAN NOT NULL DEFAULT FALSE,
  height_dm INTEGER NOT NULL,
  weight_hg INTEGER NOT NULL,
  base_stat_total INTEGER NOT NULL,
  hp INTEGER NOT NULL,
  attack INTEGER NOT NULL,
  defense INTEGER NOT NULL,
  sp_attack INTEGER NOT NULL,
  sp_defense INTEGER NOT NULL,
  speed INTEGER NOT NULL,
  rarity TEXT NOT NULL CHECK (rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical')),
  is_legendary BOOLEAN NOT NULL DEFAULT FALSE,
  is_mythical BOOLEAN NOT NULL DEFAULT FALSE,
  description_es TEXT NOT NULL,
  genus_es TEXT,
  sprite_pixel TEXT NOT NULL,
  sprite_shiny TEXT,
  sprite_artwork TEXT,
  cry_url TEXT,
  generation INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pokemon_catalog_rarity ON public.pokemon_catalog (rarity);
CREATE INDEX IF NOT EXISTS idx_pokemon_catalog_types ON public.pokemon_catalog USING GIN (types);

-- 2. Perfiles de usuario (vinculados a auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  pokecuartos INTEGER NOT NULL DEFAULT 500 CHECK (pokecuartos >= 0),
  candies INTEGER NOT NULL DEFAULT 0 CHECK (candies >= 0),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  wordle_streak INTEGER NOT NULL DEFAULT 0 CHECK (wordle_streak >= 0),
  wordle_best_streak INTEGER NOT NULL DEFAULT 0 CHECK (wordle_best_streak >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Pokédex desbloqueada por usuario
CREATE TABLE IF NOT EXISTS public.user_pokedex (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pokemon_id INTEGER NOT NULL REFERENCES public.pokemon_catalog(id) ON DELETE CASCADE,
  times_obtained INTEGER NOT NULL DEFAULT 1 CHECK (times_obtained >= 1),
  has_shiny BOOLEAN NOT NULL DEFAULT FALSE,
  obtained_via TEXT NOT NULL DEFAULT 'gacha' CHECK (obtained_via IN ('gacha', 'evolution', 'starter', 'reward')),
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, pokemon_id)
);

CREATE INDEX IF NOT EXISTS idx_user_pokedex_user ON public.user_pokedex (user_id);

-- 4. Reto diario de PokéWordle (privado en RLS; solo accesible desde el servidor)
CREATE TABLE IF NOT EXISTS public.daily_wordle (
  puzzle_date DATE PRIMARY KEY,
  pokemon_id INTEGER NOT NULL REFERENCES public.pokemon_catalog(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Intentos de PokéWordle diario por usuario
CREATE TABLE IF NOT EXISTS public.wordle_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  puzzle_date DATE NOT NULL REFERENCES public.daily_wordle(puzzle_date) ON DELETE CASCADE,
  guesses INTEGER[] NOT NULL DEFAULT '{}',
  won BOOLEAN NOT NULL DEFAULT FALSE,
  attempts_count INTEGER NOT NULL DEFAULT 0 CHECK (attempts_count >= 0),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, puzzle_date)
);

CREATE INDEX IF NOT EXISTS idx_wordle_attempts_user_date ON public.wordle_attempts (user_id, puzzle_date);

-- 6. Medallas de Gimnasio y logros de usuario
CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL,
  badge_name TEXT NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_code)
);

CREATE INDEX IF NOT EXISTS idx_user_badges_user ON public.user_badges (user_id);

-- Triggers de actualización y alta automática de perfil
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'username', 'entrenador_' || LEFT(NEW.id::text, 8))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Row Level Security (RLS)
ALTER TABLE public.pokemon_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_pokedex ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_wordle ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wordle_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura/escritura
DROP POLICY IF EXISTS "Catálogo Pokémon visible públicamente" ON public.pokemon_catalog;
CREATE POLICY "Catálogo Pokémon visible públicamente"
  ON public.pokemon_catalog
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Usuario ve su propio perfil" ON public.profiles;
CREATE POLICY "Usuario ve su propio perfil"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Usuario actualiza su propio username" ON public.profiles;
CREATE POLICY "Usuario actualiza su propio username"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Usuario ve su propia Pokédex" ON public.user_pokedex;
CREATE POLICY "Usuario ve su propia Pokédex"
  ON public.user_pokedex
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuario ve sus propios intentos de Wordle" ON public.wordle_attempts;
CREATE POLICY "Usuario ve sus propios intentos de Wordle"
  ON public.wordle_attempts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuario ve sus propias medallas" ON public.user_badges;
CREATE POLICY "Usuario ve sus propias medallas"
  ON public.user_badges
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
