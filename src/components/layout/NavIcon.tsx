import type { NavIconId } from '@/config/navigation';

export function PokeballMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="16" cy="16" r="14" className="fill-surface stroke-ink" strokeWidth="2.5" />
      <path
        d="M2.5 16C2.5 8.544 8.544 2.5 16 2.5C23.456 2.5 29.5 8.544 29.5 16H2.5Z"
        className="fill-poke-red"
      />
      <rect x="2" y="14.5" width="28" height="3" className="fill-ink" />
      <circle cx="16" cy="16" r="4.5" className="fill-surface stroke-ink" strokeWidth="2.5" />
      <circle cx="16" cy="16" r="1.75" className="fill-ink" />
    </svg>
  );
}

export function NavIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: NavIconId;
  className?: string;
}) {
  switch (name) {
    case 'home':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          <path d="M9 21v-6h6v6" />
        </svg>
      );
    case 'pokedex':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <circle cx="9.5" cy="8" r="2" />
          <path d="M14 7.5h3" />
          <path d="M8 14h8" />
          <path d="M8 17.5h5" />
        </svg>
      );
    case 'gamepad':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="2.5" y="6.5" width="19" height="11" rx="4" />
          <path d="M7.5 10v4" />
          <path d="M5.5 12h4" />
          <circle cx="15.5" cy="10.5" r="0.8" fill="currentColor" />
          <circle cx="17.5" cy="13" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'roulette':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 3v6.5" />
          <path d="M12 14.5V21" />
          <path d="M3 12h6.5" />
          <path d="M14.5 12H21" />
        </svg>
      );
    case 'backpack':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6" />
          <rect x="5" y="6" width="14" height="15" rx="3" />
          <path d="M5 12h14" />
          <path d="M9 15.5h6" />
        </svg>
      );
  }
}
