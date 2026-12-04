'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getBreadcrumbsForPath } from '@/config/navigation';
import { useTrainer } from '@/components/providers/TrainerProvider';
import { PokeballMark } from './NavIcon';
import { ThemeToggle } from './ThemeToggle';

export function TopBar({ authSlot }: { authSlot: React.ReactNode }) {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbsForPath(pathname);
  const { trainer } = useTrainer();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-surface/90 px-4 backdrop-blur-md sm:px-6">
      {/* Izquierda: Logo en móvil + Breadcrumbs en desktop */}
      <div className="flex min-w-0 items-center gap-2.5">
        <Link
          href="/"
          className="flex items-center gap-2 lg:hidden"
          aria-label="Ir al Centro Pokémon"
        >
          <PokeballMark className="h-7 w-7 shrink-0" />
          <span className="text-sm font-extrabold tracking-tight text-ink">
            PokéApp
          </span>
        </Link>

        <nav
          aria-label="Ruta actual"
          className="hidden items-center gap-1.5 text-sm lg:flex"
        >
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <span key={crumb.href} className="flex items-center gap-1.5">
                {index > 0 && (
                  <span className="text-ink-muted/60" aria-hidden="true">
                    /
                  </span>
                )}
                {isLast ? (
                  <span className="font-bold text-ink">{crumb.label}</span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="font-medium text-ink-muted transition-colors hover:text-ink"
                  >
                    {crumb.label}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      {/* Derecha: Economía, Selector Día/Noche y Estado de sesión */}
      <div className="flex items-center gap-2">
        <div
          title="Pokécuartos disponibles"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-2.5 text-xs font-bold text-ink"
        >
          <span className="font-pixel text-[11px] text-amber-500">₽</span>
          <span className="font-mono">{trainer.pokecuartos}</span>
        </div>

        <div
          title="Tiradas de Pokéball disponibles"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-2.5 text-xs font-bold text-ink"
        >
          <PokeballMark className="h-4 w-4" />
          <span className="font-mono">{trainer.pokeballTickets}</span>
          <span className="hidden text-ink-muted sm:inline">tiradas</span>
        </div>

        <div
          title="Caramelos de evolución"
          className="hidden h-9 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-2.5 text-xs font-bold text-ink sm:inline-flex"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-poke-blue" />
          <span className="font-mono">{trainer.candies}</span>
        </div>

        <ThemeToggle />

        {authSlot}
      </div>
    </header>
  );
}
