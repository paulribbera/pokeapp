import type { Metadata } from 'next';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { LEGAL_LAST_UPDATED, LEGAL_PAGES } from '@/config/legal';

export const metadata: Metadata = {
  title: 'Centro legal — PokéApp Kanto',
  description: 'Aviso legal, términos, privacidad y cookies de PokéApp Kanto.',
};

const HIGHLIGHTS = [
  'Proyecto de fans gratuito y no oficial: no está afiliado a Nintendo, The Pokémon Company, Creatures ni GAME FREAK.',
  'Puedes jugar sin cuenta: en modo invitado tu progreso se queda en tu navegador.',
  'Los Pokécuartos, tiradas y demás elementos son virtuales: no se compran con dinero real ni tienen valor económico.',
  'La web mostrará anuncios identificados como tales; los personalizados solo con tu consentimiento.',
  'No vendemos tus datos y puedes descargarlos o borrarlos cuando quieras.',
];

export default function LegalIndexPage() {
  return (
    <PageContainer
      badge="Legal"
      title="Centro legal"
      subtitle={`Toda la información legal de PokéApp Kanto en un solo sitio. Última actualización: ${LEGAL_LAST_UPDATED}.`}
      maxWidth="narrow"
    >
      <section className="rounded-2xl border border-border-subtle bg-surface p-5">
        <h2 className="text-sm font-bold tracking-wide text-ink-muted uppercase">En pocas palabras</h2>
        <ul className="mt-3 space-y-2 text-sm text-ink">
          {HIGHLIGHTS.map((text) => (
            <li key={text} className="flex gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-poke-red" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Este resumen no sustituye a los documentos completos, que son los que tienen validez.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {LEGAL_PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            className="group rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs transition-all hover:border-poke-red/50 hover:shadow-md"
          >
            <h2 className="font-bold text-ink group-hover:text-poke-red">{page.label}</h2>
            <p className="mt-1.5 text-sm text-ink-muted">{page.description}</p>
          </Link>
        ))}
      </div>
    </PageContainer>
  );
}
