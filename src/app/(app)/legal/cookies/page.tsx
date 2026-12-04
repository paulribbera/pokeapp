import type { Metadata } from 'next';
import Link from 'next/link';
import {
  LegalDocument,
  LegalSection,
  OwnerEmail,
  SiteName,
} from '@/components/legal/LegalDocument';

export const metadata: Metadata = {
  title: 'Política de cookies — PokéApp Kanto',
  description:
    'Cookies y almacenamiento local que usa PokéApp Kanto, publicidad y cómo gestionar tu consentimiento.',
};

const TOC = [
  { id: 'que-son', title: 'Qué son las cookies' },
  { id: 'actuales', title: 'Qué usamos hoy' },
  { id: 'publicidad', title: 'Cookies de publicidad' },
  { id: 'analitica', title: 'Cookies de análisis' },
  { id: 'consentimiento', title: 'Cómo das y retiras tu consentimiento' },
  { id: 'navegador', title: 'Gestión desde el navegador' },
  { id: 'cambios', title: 'Actualizaciones' },
];

const BROWSER_LINKS = [
  { name: 'Google Chrome', href: 'https://support.google.com/chrome/answer/95647' },
  { name: 'Mozilla Firefox', href: 'https://support.mozilla.org/es/kb/Borrar%20cookies' },
  { name: 'Safari (macOS)', href: 'https://support.apple.com/es-es/guide/safari/sfri11471/mac' },
  { name: 'Safari (iPhone/iPad)', href: 'https://support.apple.com/es-es/105082' },
  { name: 'Microsoft Edge', href: 'https://support.microsoft.com/es-es/microsoft-edge' },
];

export default function CookiesPage() {
  return (
    <LegalDocument
      title="Política de cookies"
      subtitle="Qué guardamos en tu dispositivo, para qué y cómo puedes decidir sobre ello."
      toc={TOC}
    >
      <LegalSection id="que-son" title="1. Qué son las cookies">
        <p>
          Las cookies son pequeños archivos que una web guarda en tu dispositivo. Esta política
          cubre también tecnologías similares, como el <strong>almacenamiento local</strong>{' '}
          (localStorage) del navegador, píxeles o identificadores de dispositivo, conforme al
          artículo 22.2 de la LSSI-CE y a la Guía sobre el uso de cookies de la Agencia Española de
          Protección de Datos.
        </p>
        <p>
          Las cookies <strong>técnicas o necesarias</strong> (las imprescindibles para prestar el
          servicio que pides) no requieren consentimiento. Las demás (preferencias no esenciales,
          análisis, publicidad) solo se instalan si las aceptas.
        </p>
      </LegalSection>

      <LegalSection id="actuales" title="2. Qué usamos hoy">
        <p>
          Actualmente <SiteName /> <strong>solo utiliza elementos técnicos y propios</strong>,
          exentos de consentimiento. No usamos cookies de terceros, de análisis ni de publicidad.
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Finalidad</th>
                <th>Duración</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>pokeapp_theme</code></td>
                <td>Almacenamiento local, propio, técnico</td>
                <td>Recordar si prefieres el modo Día o Noche que has elegido.</td>
                <td>Hasta que lo borres</td>
              </tr>
              <tr>
                <td><code>pokeapp_guest_state_v1</code></td>
                <td>Almacenamiento local, propio, técnico</td>
                <td>Guardar tu progreso en modo invitado (saldo, colección). No se envía a nuestros servidores.</td>
                <td>Hasta que lo borres</td>
              </tr>
              <tr>
                <td><code>sb-…-auth-token</code></td>
                <td>Cookie propia, técnica</td>
                <td>
                  Mantener tu sesión iniciada de forma segura. Solo se crea si inicias sesión con
                  una cuenta.
                </td>
                <td>Hasta cerrar sesión o, como máximo, 400 días</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Las imágenes de los Pokémon se descargan desde el servidor de GitHub del proyecto
          PokéAPI. Esa descarga no instala cookies en tu dispositivo, aunque GitHub recibe tu
          dirección IP para servirlas (ver la <Link href="/legal/privacidad">Política de privacidad</Link>).
        </p>
      </LegalSection>

      <LegalSection id="publicidad" title="3. Cookies de publicidad (próximamente)">
        <p>
          Cuando <SiteName /> empiece a mostrar anuncios, redes publicitarias de terceros como{' '}
          <strong>Google AdSense</strong> podrán usar cookies e identificadores para:
        </p>
        <ul>
          <li>almacenar o acceder a información en tu dispositivo;</li>
          <li>mostrar anuncios <strong>no personalizados</strong> (según el contenido de la página o tu ubicación aproximada);</li>
          <li>crear un perfil y mostrar anuncios <strong>personalizados</strong> según tus intereses;</li>
          <li>medir el rendimiento de los anuncios y prevenir el fraude;</li>
          <li>limitar el número de veces que ves un mismo anuncio.</li>
        </ul>
        <p>
          Estas cookies son de terceros y su duración la fija cada proveedor (habitualmente entre
          unos meses y 13 meses). Antes de activarlas publicaremos aquí la tabla detallada y la
          lista de proveedores estará siempre disponible en el panel de consentimiento. Ninguna de
          ellas se cargará hasta que des tu consentimiento.
        </p>
      </LegalSection>

      <LegalSection id="analitica" title="4. Cookies de análisis">
        <p>
          No usamos herramientas de analítica. Si en el futuro incorporamos alguna, priorizaremos
          opciones que no identifiquen al usuario. Si requiere consentimiento, se añadirá al panel
          de cookies y se actualizará esta política antes de activarla.
        </p>
      </LegalSection>

      <LegalSection id="consentimiento" title="5. Cómo das y retiras tu consentimiento">
        <p>Cuando incorporemos cookies que lo necesiten:</p>
        <ul>
          <li>
            Verás un panel en tu primera visita con botones de <strong>«Aceptar todo»</strong>,{' '}
            <strong>«Rechazar todo»</strong> y <strong>«Configurar»</strong>, con el mismo
            protagonismo. Seguir navegando o cerrar el panel no se considerará aceptación.
          </li>
          <li>
            Podrás aceptar o rechazar por finalidades y por proveedores. Usaremos una plataforma
            de gestión del consentimiento certificada según el marco TCF de IAB Europe.
          </li>
          <li>
            Podrás <strong>cambiar o retirar</strong> tu consentimiento en cualquier momento desde
            el enlace «Configurar cookies» del pie de página, tan fácilmente como lo diste.
          </li>
          <li>
            Recordaremos tu elección hasta 13 meses. Pasado ese tiempo, o si cambian los
            proveedores o finalidades, te la volveremos a pedir.
          </li>
        </ul>
        <p>
          Rechazar las cookies de publicidad no te impide usar ninguna función de <SiteName />.
        </p>
      </LegalSection>

      <LegalSection id="navegador" title="6. Gestión desde el navegador">
        <p>
          También puedes bloquear o borrar cookies y el almacenamiento local desde la
          configuración de tu navegador. Ten en cuenta que, si borras el almacenamiento local,
          perderás el progreso del modo invitado, y si bloqueas las cookies técnicas no podrás
          iniciar sesión.
        </p>
        <ul>
          {BROWSER_LINKS.map((b) => (
            <li key={b.name}>
              <a href={b.href} target="_blank" rel="noopener noreferrer">
                {b.name}
              </a>
            </li>
          ))}
        </ul>
      </LegalSection>

      <LegalSection id="cambios" title="7. Actualizaciones">
        <p>
          Actualizaremos esta política cada vez que cambien las cookies que utilizamos, en
          particular al activar la publicidad. Para cualquier duda, escríbenos a <OwnerEmail />.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
