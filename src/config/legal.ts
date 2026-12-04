/**
 * Datos del titular y parámetros de los textos legales.
 *
 * IMPORTANTE antes de desplegar en producción:
 * - Rellena todos los campos que están a `null`. Mientras falte alguno, las
 *   páginas legales muestran un aviso amarillo de "datos pendientes".
 * - Estos datos se publican en la web (lo exige la LSSI-CE, art. 10), así que
 *   aquí NUNCA deben ir contraseñas ni claves: esas van solo en `.env`.
 * - Usa un email de contacto dedicado a la web (no tu correo personal).
 */
export interface LegalOwner {
  /** Nombre y apellidos (persona física) o razón social. */
  name: string | null;
  /** NIF / DNI / NIE o CIF. */
  taxId: string | null;
  /** Domicilio a efectos de notificaciones. */
  address: string | null;
  /** Email de contacto y para ejercer derechos de privacidad. */
  email: string | null;
  /** Datos registrales (solo si es una sociedad). */
  registry?: string | null;
}

export const LEGAL_OWNER: LegalOwner = {
  name: null,
  taxId: null,
  address: null,
  email: null,
  registry: null,
};

export const SITE_NAME = 'PokéApp Kanto';
/** Dominio público; se completará al desplegar en Vercel. */
export const SITE_URL: string | null = null;

/** Fecha de la versión vigente de los textos legales. */
export const LEGAL_LAST_UPDATED = '4 de diciembre de 2026';

/** Edad mínima para crear una cuenta sin consentimiento parental (LOPDGDD, art. 7). */
export const MIN_ACCOUNT_AGE = 14;

/** Proveedores que tratan datos. Mantener sincronizado con la realidad del despliegue. */
export const DATA_PROCESSORS = {
  supabase: {
    name: 'Supabase Inc.',
    role: 'Base de datos y autenticación de cuentas',
    location: 'Servidores en Londres (Reino Unido, región eu-west-2)',
    safeguard:
      'Reino Unido cuenta con decisión de adecuación de la Comisión Europea; además, Supabase ofrece un acuerdo de encargo de tratamiento (DPA) con cláusulas contractuales tipo.',
  },
  vercel: {
    name: 'Vercel Inc.',
    role: 'Alojamiento web y entrega de contenido (CDN)',
    location: 'Estados Unidos y red global de servidores',
    safeguard:
      'Marco de Privacidad de Datos UE-EE. UU. (Data Privacy Framework) y/o cláusulas contractuales tipo de la Comisión Europea.',
  },
  github: {
    name: 'GitHub Inc. (repositorio público de PokéAPI)',
    role: 'Servidor desde el que tu navegador descarga las imágenes (sprites) de los Pokémon',
    location: 'Estados Unidos',
    safeguard:
      'Marco de Privacidad de Datos UE-EE. UU. y/o cláusulas contractuales tipo.',
  },
} as const;

export const LEGAL_PAGES = [
  {
    href: '/legal/aviso-legal',
    label: 'Aviso legal',
    description: 'Titular de la web, propiedad intelectual y marcas de terceros.',
  },
  {
    href: '/legal/terminos',
    label: 'Términos y condiciones',
    description: 'Reglas de uso, cuentas, economía virtual, minijuegos, ruleta y anuncios.',
  },
  {
    href: '/legal/privacidad',
    label: 'Política de privacidad',
    description: 'Qué datos tratamos, para qué, con quién y cómo ejercer tus derechos.',
  },
  {
    href: '/legal/cookies',
    label: 'Política de cookies',
    description: 'Cookies y almacenamiento local, publicidad y cómo gestionar tu consentimiento.',
  },
] as const;

export function getMissingLegalFields(): string[] {
  const missing: string[] = [];
  if (!LEGAL_OWNER.name) missing.push('nombre o razón social del titular');
  if (!LEGAL_OWNER.taxId) missing.push('NIF/CIF');
  if (!LEGAL_OWNER.address) missing.push('domicilio');
  if (!LEGAL_OWNER.email) missing.push('email de contacto');
  if (!SITE_URL) missing.push('dominio de la web');
  return missing;
}
