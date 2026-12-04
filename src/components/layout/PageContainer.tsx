interface PageContainerProps {
  title: string;
  subtitle?: string;
  badge?: string;
  headerActions?: React.ReactNode;
  maxWidth?: 'narrow' | 'default' | 'wide';
  children: React.ReactNode;
}

const WIDTH_CLASS: Record<NonNullable<PageContainerProps['maxWidth']>, string> = {
  narrow: 'max-w-3xl',
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
};

export function PageContainer({
  title,
  subtitle,
  badge,
  headerActions,
  maxWidth = 'default',
  children,
}: PageContainerProps) {
  return (
    <div className={`mx-auto w-full space-y-6 ${WIDTH_CLASS[maxWidth]}`}>
      <section className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface/90 p-5 shadow-xs backdrop-blur-md sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          {badge && (
            <span className="inline-flex items-center rounded-lg bg-poke-red-soft px-2.5 py-1 font-pixel text-[10px] tracking-wider text-poke-red uppercase">
              {badge}
            </span>
          )}
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
              {subtitle}
            </p>
          )}
        </div>

        {headerActions && (
          <div className="flex shrink-0 items-center gap-2">{headerActions}</div>
        )}
      </section>

      {children}
    </div>
  );
}
