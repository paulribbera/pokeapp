-- Permisos explícitos de esquema y tablas para los roles de Supabase (anon, authenticated, service_role)

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- service_role tiene acceso total a todas las tablas, secuencias y funciones
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Catálogo de Pokémon visible en modo invitado (anon) y usuarios autenticados
GRANT SELECT ON TABLE public.pokemon_catalog TO anon, authenticated;

-- Perfiles: lectura propia y actualización restringida solo a username (economía controlada en servidor)
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (username) ON TABLE public.profiles TO authenticated;

-- Tablas de progreso de usuario: solo lectura desde cliente; mutaciones vía servidor / service_role
GRANT SELECT ON TABLE public.user_pokedex TO authenticated;
GRANT SELECT ON TABLE public.wordle_attempts TO authenticated;
GRANT SELECT ON TABLE public.user_badges TO authenticated;
