'use client';

import Link from 'next/link';

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-border-subtle bg-surface p-8 text-center shadow-xs">
      <span className="font-pixel text-xs text-poke-red">ERROR DEL SISTEMA</span>
      <h2 className="mt-2 text-xl font-extrabold text-ink">
        Algo falló en el Centro Pokémon
      </h2>
      <p className="mt-2 text-sm text-ink-muted">
        Ocurrió un error inesperado al cargar esta pantalla. Puedes reintentar o volver al inicio.
      </p>
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center rounded-xl bg-poke-red px-4 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          Reintentar
        </button>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-xl border border-border-subtle bg-surface px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
        >
          Ir al Inicio
        </Link>
      </div>
    </div>
  );
}
