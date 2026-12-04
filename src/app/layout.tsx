import type { Metadata } from 'next';
import { Geist_Mono, Plus_Jakarta_Sans, Silkscreen } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { TrainerProvider } from '@/components/providers/TrainerProvider';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const silkscreen = Silkscreen({
  variable: '--font-silkscreen',
  weight: ['400', '700'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'PokéApp Kanto — Pokédex y Minijuegos Gen 1',
  description:
    'Colecciona los 151 Pokémon de Kanto, juega a PokéWordle y pon a prueba tus conocimientos en español.',
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('pokeapp_theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${geistMono.variable} ${silkscreen.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-app font-sans text-ink transition-colors duration-200">
        <ThemeProvider>
          <TrainerProvider>{children}</TrainerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
