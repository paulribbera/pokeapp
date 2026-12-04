'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_NAVIGATION, isNavItemActive } from '@/config/navigation';
import { NavIcon } from './NavIcon';

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación móvil"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-surface/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-1 pb-[env(safe-area-inset-bottom)]">
        {APP_NAVIGATION.map((item) => {
          const active = isNavItemActive(pathname, item.href);

          if (!item.available) {
            return (
              <div
                key={item.id}
                aria-disabled="true"
                title={`${item.label} (Próximamente)`}
                className="flex flex-col items-center justify-center gap-1 py-2 text-ink-muted/45"
              >
                <NavIcon name={item.icon} className="h-5 w-5" />
                <span className="text-[10px] font-medium">{item.shortLabel}</span>
              </div>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-2 transition-colors ${
                active ? 'text-poke-red' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <NavIcon name={item.icon} className="h-5 w-5" />
              <span className="text-[10px] font-bold">{item.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
