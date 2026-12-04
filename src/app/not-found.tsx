import Link from 'next/link';
import { PokeballMark } from '@/components/layout/NavIcon';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 text-center">
      <PokeballMark className="h-14 w-14 opacity-80" />
      <p className="mt-4 font-pixel text-xs text-poke-red">ERROR 404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
        Ruta salvaje no encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        Parece que esta zona de Kanto todavía está en construcción o la dirección no existe.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-xl bg-poke-red px-5 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          Volver al Centro Pokémon
        </Link>
        <Link
          href="/pokedex"
          className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-5 text-sm font-semibold text-ink hover:bg-surface-muted"
        >
          Ver Pokédex
        </Link>
      </div>
    </div>
  );
}
