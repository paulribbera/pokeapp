-- Añadir tiradas de Pokéball de bienvenida y control de premio por inicio de sesión en profiles

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS pokeball_tickets INTEGER NOT NULL DEFAULT 3 CHECK (pokeball_tickets >= 0),
  ADD COLUMN IF NOT EXISTS login_bonus_claimed BOOLEAN NOT NULL DEFAULT FALSE;
