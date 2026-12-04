import Link from 'next/link';
import { LEGAL_PAGES, SITE_NAME } from '@/config/legal';

export function SiteFooter() {
  return (
    <footer className="px-4 pb-24 sm:px-6 lg:px-8 lg:pb-8">
      <div className="mx-auto max-w-6xl rounded-2xl border border-border-subtle bg-surface/90 px-5 py-4 text-xs text-ink-muted backdrop-blur-md">
        <nav aria-label="Información legal" className="flex flex-wrap gap-x-4 gap-y-1.5">
          {LEGAL_PAGES.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              className="font-semibold transition-colors hover:text-poke-red"
            >
              {page.label}
            </Link>
          ))}
        </nav>
        <p className="mt-2.5 leading-relaxed">
          {SITE_NAME} es un proyecto de fans no oficial, sin relación con Nintendo, The Pokémon
          Company, Creatures Inc. ni GAME FREAK inc. Pokémon y sus nombres son marcas de sus
          respectivos titulares. Datos e imágenes vía PokéAPI.
        </p>
      </div>
    </footer>
  );
}
