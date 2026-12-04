'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  APP_NAVIGATION,
  isNavItemActive,
} from '@/config/navigation';
import { SIGN_IN_BONUS_TICKETS } from '@/types/trainer';
import { NavIcon, PokeballMark } from './NavIcon';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Navegación principal"
      className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-border-subtle bg-surface/90 backdrop-blur-md transition-[width] duration-200 ${
        collapsed ? 'lg:w-20' : 'lg:w-64'
      }`}
    >
      {/* Cabecera de marca */}
      <div className="flex h-16 items-center justify-between border-b border-border-subtle px-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <PokeballMark className="h-8 w-8 shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold tracking-tight text-ink">
                PokéApp
              </div>
              <div className="font-pixel text-[10px] tracking-wider text-poke-red">
                KANTO · 151
              </div>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expandir menú lateral' : 'Colapsar menú lateral'}
          title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-4 w-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      </div>

      {/* Links de navegación desde registro centralizado */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto p-3">
        {APP_NAVIGATION.map((item) => {
          const active = isNavItemActive(pathname, item.href);

          if (!item.available) {
            return (
              <div
                key={item.id}
                title={`${item.label} — Próximamente`}
                aria-disabled="true"
                className={`flex cursor-not-allowed items-center rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted/65 ${
                  collapsed ? 'justify-center' : 'justify-between'
                }`}
              >
                <span className="flex items-center gap-3">
                  <NavIcon name={item.icon} className="h-5 w-5 shrink-0" />
                  {!collapsed && <span>{item.shortLabel}</span>}
                </span>
                {!collapsed && item.badge && (
                  <span className="rounded-md bg-surface-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                    {item.badge}
                  </span>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              title={item.label}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                collapsed ? 'justify-center' : 'justify-between'
              } ${
                active
                  ? 'bg-poke-red-soft text-poke-red'
                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              <span className="flex items-center gap-3">
                <NavIcon name={item.icon} className="h-5 w-5 shrink-0" />
                {!collapsed && <span>{item.shortLabel}</span>}
              </span>
              {!collapsed && item.badge && (
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                    active
                      ? 'bg-poke-red text-white'
                      : 'bg-surface-muted text-ink-muted'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Tarjeta inferior informativa del bonus por iniciar sesión */}
      {!collapsed && (
        <div className="p-3">
          <div className="rounded-2xl border border-border-subtle bg-surface-muted/80 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <span className="inline-flex h-2 w-2 rounded-full bg-poke-emerald" />
              Bonus de Entrenador
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Empiezas como invitado con tiradas de bienvenida. Al iniciar sesión recibirás{' '}
              <span className="font-bold text-poke-red">
                +{SIGN_IN_BONUS_TICKETS} tiradas extra
              </span>
              .
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
