-- Añadir generaciones y movimientos aprendibles a pokemon_catalog

ALTER TABLE public.pokemon_catalog
  ADD COLUMN IF NOT EXISTS generations TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS moves JSONB NOT NULL DEFAULT '[]'::jsonb;
