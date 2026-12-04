import { LEGAL_PAGES } from './legal';

export type NavIconId =
  | 'home'
  | 'pokedex'
  | 'gamepad'
  | 'roulette'
  | 'backpack';

export interface NavItem {
  id: string;
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: NavIconId;
  available: boolean;
  badge?: string;
  children?: NavItem[];
}

export const APP_NAVIGATION: NavItem[] = [
  {
    id: 'inicio',
    href: '/',
    label: 'Centro Pokémon',
    shortLabel: 'Inicio',
    description: 'Resumen de tu aventura, saldo y accesos rápidos en Kanto.',
    icon: 'home',
    available: true,
  },
  {
    id: 'pokedex',
    href: '/pokedex',
    label: 'Pokédex Kanto',
    shortLabel: 'Pokédex',
    description: 'Explora los 151 Pokémon originales de la primera generación.',
    icon: 'pokedex',
    available: true,
    badge: '151',
  },
  {
    id: 'jugar',
    href: '/jugar',
    label: 'Minijuegos',
    shortLabel: 'Jugar',
    description: 'PokéWordle, siluetas, estadísticas y retos de gimnasio.',
    icon: 'gamepad',
    available: false,
    badge: 'Pronto',
    children: [
      {
        id: 'pokewordle',
        href: '/jugar/pokewordle',
        label: 'PokéWordle',
        shortLabel: 'Wordle',
        description: 'Adivina el Pokémon secreto de Kanto por sus pistas.',
        icon: 'gamepad',
        available: false,
        badge: 'Pronto',
      },
      {
        id: 'quien-es',
        href: '/jugar/quien-es',
        label: '¿Quién es ese Pokémon?',
        shortLabel: 'Siluetas',
        description: 'Identifica al Pokémon por su silueta y su grito clásico.',
        icon: 'gamepad',
        available: false,
        badge: 'Pronto',
      },
      {
        id: 'mayor-o-menor',
        href: '/jugar/mayor-o-menor',
        label: 'Mayor o Menor',
        shortLabel: 'Stats',
        description: 'Compara estadísticas base entre Pokémon de Kanto.',
        icon: 'gamepad',
        available: false,
        badge: 'Pronto',
      },
      {
        id: 'gimnasios',
        href: '/jugar/gimnasios',
        label: 'Reto de Gimnasios',
        shortLabel: 'Gimnasios',
        description: 'Consigue las 8 medallas clásicas de Kanto.',
        icon: 'gamepad',
        available: false,
        badge: 'Pronto',
      },
    ],
  },
  {
    id: 'ruleta',
    href: '/ruleta',
    label: 'Ruleta Pokéball',
    shortLabel: 'Ruleta',
    description: 'Usa tus tiradas o Pokécuartos para desbloquear Pokémon.',
    icon: 'roulette',
    available: false,
    badge: 'Pronto',
  },
  {
    id: 'mochila',
    href: '/mochila',
    label: 'Mochila y Perfil',
    shortLabel: 'Mochila',
    description: 'Medallas, caramelos, estadísticas y sincronización de cuenta.',
    icon: 'backpack',
    available: false,
    badge: 'Pronto',
  },
];

export interface BreadcrumbItem {
  label: string;
  href: string;
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getBreadcrumbsForPath(pathname: string): BreadcrumbItem[] {
  if (pathname === '/') {
    return [{ label: 'Centro Pokémon', href: '/' }];
  }

  const crumbs: BreadcrumbItem[] = [{ label: 'Inicio', href: '/' }];

  if (pathname === '/legal' || pathname.startsWith('/legal/')) {
    crumbs.push({ label: 'Legal', href: '/legal' });
    const page = LEGAL_PAGES.find((p) => p.href === pathname);
    if (page) crumbs.push({ label: page.label, href: page.href });
    return crumbs;
  }

  for (const item of APP_NAVIGATION) {
    if (item.href !== '/' && isNavItemActive(pathname, item.href)) {
      crumbs.push({ label: item.label, href: item.href });
      if (item.children) {
        const child = item.children.find((c) =>
          isNavItemActive(pathname, c.href)
        );
        if (child) {
          crumbs.push({ label: child.label, href: child.href });
        }
      }
      break;
    }
  }

  return crumbs;
}
