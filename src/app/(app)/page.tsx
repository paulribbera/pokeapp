import Image from 'next/image';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { NavIcon } from '@/components/layout/NavIcon';
import { TrainerOverviewCards } from '@/components/home/TrainerOverviewCards';
import { APP_NAVIGATION } from '@/config/navigation';
import { SIGN_IN_BONUS_TICKETS } from '@/types/trainer';

export default function HomePage() {
  const sections = APP_NAVIGATION.filter((item) => item.href !== '/');

  return (
    <PageContainer
      badge="Generación I · Kanto"
      title="Centro Pokémon"
      subtitle="Tu base de operaciones en Kanto. Empieza al instante en modo invitado con tiradas de bienvenida y explora la Pokédex mientras preparamos los minijuegos."
      headerActions={
        <Link
          href="/pokedex"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-poke-red px-4 text-sm font-bold text-white shadow-xs transition-opacity hover:opacity-90"
        >
          Abrir Pokédex
        </Link>
      }
    >
      {/* Resumen de economía y progreso del entrenador */}
      <TrainerOverviewCards />

      {/* Aviso de tiradas de bienvenida y premio por iniciar sesión */}
      <section
        id="premio-sesion"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-4">
          <Image
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png"
            alt="Pikachu pixel art"
            width={64}
            height={64}
            className="pixel-art h-16 w-16 shrink-0 rounded-xl border border-border-subtle bg-surface-muted p-1"
          />
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2">
              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300">
                Premio de Cuenta
              </span>
              <span className="font-pixel text-[10px] text-ink-muted">
                +{SIGN_IN_BONUS_TICKETS} TIRADAS EXTRA
              </span>
            </div>
            <h2 className="text-base font-bold text-ink">
              ¡Tienes 3 tiradas de bienvenida listas en Modo Invitado!
            </h2>
            <p className="text-sm text-ink-muted">
              Cuando conectemos el sistema de cuentas con Supabase Auth, iniciar sesión conservará tu progreso en la nube y te premiará con{' '}
              <span className="font-semibold text-ink">
                +{SIGN_IN_BONUS_TICKETS} tiradas adicionales
              </span>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Módulos de la aplicación desde el registro centralizado */}
      <section className="space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface/90 px-4 py-2.5 backdrop-blur-md">
          <h2 className="text-sm font-bold tracking-wide text-ink-muted uppercase">
            Módulos de PokéApp
          </h2>
          <span className="text-xs text-ink-muted">
            Arquitectura modular escalable
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {sections.map((section) => {
            if (!section.available) {
              return (
                <div
                  key={section.id}
                  className="flex flex-col justify-between rounded-2xl border border-dashed border-border-subtle bg-surface/90 p-5 backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-ink-muted">
                        <NavIcon name={section.icon} className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-ink">{section.label}</h3>
                        <p className="text-xs text-ink-muted">
                          {section.href}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-md bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                      {section.badge ?? 'Pronto'}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-ink-muted">
                    {section.description}
                  </p>
                </div>
              );
            }

            return (
              <Link
                key={section.id}
                href={section.href}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs transition-all hover:border-poke-red/50 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-poke-red-soft text-poke-red transition-transform group-hover:scale-105">
                      <NavIcon name={section.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-ink group-hover:text-poke-red">
                        {section.label}
                      </h3>
                      <p className="font-mono text-xs text-ink-muted">
                        {section.href}
                      </p>
                    </div>
                  </div>
                  {section.badge && (
                    <span className="rounded-md bg-poke-red px-2.5 py-1 font-mono text-xs font-bold text-white">
                      {section.badge}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm text-ink-muted">
                  {section.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </PageContainer>
  );
}
