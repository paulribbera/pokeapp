import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import {
  LEGAL_LAST_UPDATED,
  LEGAL_OWNER,
  LEGAL_PAGES,
  SITE_NAME,
  SITE_URL,
  getMissingLegalFields,
} from '@/config/legal';

export interface LegalTocItem {
  id: string;
  title: string;
}

/** Muestra un dato del titular o un marcador visible si aún falta. */
export function LegalValue({
  value,
  label,
}: {
  value: string | null | undefined;
  label: string;
}) {
  if (value) return <strong>{value}</strong>;
  return (
    <span className="rounded bg-amber-400/25 px-1.5 py-0.5 font-mono text-[0.85em] font-semibold text-amber-700 dark:text-amber-300">
      [{label} pendiente]
    </span>
  );
}

export const OwnerName = () => <LegalValue value={LEGAL_OWNER.name} label="Titular" />;
export const OwnerEmail = () =>
  LEGAL_OWNER.email ? (
    <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>
  ) : (
    <LegalValue value={null} label="Email de contacto" />
  );
export const SiteUrl = () => <LegalValue value={SITE_URL} label="Dominio" />;
export const SiteName = () => <strong>{SITE_NAME}</strong>;

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function LegalDocument({
  title,
  subtitle,
  toc,
  children,
}: {
  title: string;
  subtitle: string;
  toc: LegalTocItem[];
  children: React.ReactNode;
}) {
  const missing = getMissingLegalFields();

  return (
    <PageContainer badge="Legal" title={title} subtitle={subtitle} maxWidth="narrow">
      {missing.length > 0 && (
        <div
          role="note"
          className="rounded-2xl border border-amber-400/60 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/80 dark:text-amber-200"
        >
          <p className="font-bold">Borrador: faltan datos del titular</p>
          <p className="mt-1">
            Antes de publicar la web hay que completar en <code>src/config/legal.ts</code>:{' '}
            {missing.join(', ')}.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-8">
        <p className="text-xs text-ink-muted">
          Última actualización: <strong className="text-ink">{LEGAL_LAST_UPDATED}</strong>
        </p>

        <nav aria-label="Índice" className="mt-5 rounded-xl bg-surface-muted p-4">
          <p className="font-pixel text-[10px] tracking-wider text-ink-muted uppercase">Índice</p>
          <ol className="mt-2 grid list-decimal gap-1 pl-5 text-sm sm:grid-cols-2">
            {toc.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="text-ink-muted underline-offset-2 hover:text-poke-red hover:underline"
                >
                  {item.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="legal-prose mt-8 space-y-8">{children}</article>
      </div>

      <nav
        aria-label="Otros documentos legales"
        className="flex flex-wrap gap-2 rounded-2xl border border-border-subtle bg-surface/90 p-4 backdrop-blur-md"
      >
        <Link
          href="/legal"
          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-ink-muted hover:bg-surface-muted hover:text-ink"
        >
          Centro legal
        </Link>
        {LEGAL_PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            {page.label}
          </Link>
        ))}
      </nav>
    </PageContainer>
  );
}
