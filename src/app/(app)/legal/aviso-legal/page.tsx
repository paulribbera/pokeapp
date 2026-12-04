import type { Metadata } from 'next';
import Link from 'next/link';
import {
  LegalDocument,
  LegalSection,
  LegalValue,
  OwnerEmail,
  OwnerName,
  SiteName,
  SiteUrl,
} from '@/components/legal/LegalDocument';
import { LEGAL_OWNER } from '@/config/legal';

export const metadata: Metadata = {
  title: 'Aviso legal — PokéApp Kanto',
  description: 'Información sobre el titular de PokéApp Kanto, propiedad intelectual y marcas de terceros.',
};

const TOC = [
  { id: 'titular', title: 'Datos del titular' },
  { id: 'objeto', title: 'Objeto y aceptación' },
  { id: 'no-oficial', title: 'Proyecto no oficial y marcas de terceros' },
  { id: 'propiedad', title: 'Propiedad intelectual e industrial' },
  { id: 'retirada', title: 'Reclamaciones y retirada de contenidos' },
  { id: 'responsabilidad', title: 'Responsabilidad' },
  { id: 'enlaces', title: 'Enlaces a terceros' },
  { id: 'ley', title: 'Legislación y jurisdicción' },
];

export default function AvisoLegalPage() {
  return (
    <LegalDocument
      title="Aviso legal"
      subtitle="Quién está detrás de PokéApp Kanto y qué derechos corresponden a cada uno."
      toc={TOC}
    >
      <LegalSection id="titular" title="1. Datos del titular">
        <p>
          En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la
          Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de los datos
          del titular del sitio web <SiteName /> (<SiteUrl />):
        </p>
        <ul>
          <li>
            Titular: <OwnerName />
          </li>
          <li>
            NIF/CIF: <LegalValue value={LEGAL_OWNER.taxId} label="NIF/CIF" />
          </li>
          <li>
            Domicilio: <LegalValue value={LEGAL_OWNER.address} label="Domicilio" />
          </li>
          <li>
            Email de contacto: <OwnerEmail />
          </li>
          {LEGAL_OWNER.registry && <li>Datos registrales: {LEGAL_OWNER.registry}</li>}
        </ul>
        <p>
          Este email es también el punto de contacto único para usuarios y autoridades a efectos del
          Reglamento (UE) 2022/2065 de Servicios Digitales. Puedes escribirnos en español o en
          inglés.
        </p>
      </LegalSection>

      <LegalSection id="objeto" title="2. Objeto y aceptación">
        <p>
          <SiteName /> es una web gratuita de entretenimiento centrada en los 151 Pokémon de la
          primera generación (Kanto): Pokédex, minijuegos, ruleta de desbloqueo y colección. El
          acceso y uso de la web te atribuye la condición de usuario e implica la aceptación de
          este Aviso legal, de los <Link href="/legal/terminos">Términos y condiciones</Link>, de la{' '}
          <Link href="/legal/privacidad">Política de privacidad</Link> y de la{' '}
          <Link href="/legal/cookies">Política de cookies</Link>.
        </p>
        <p>
          La web se financiará en el futuro mediante publicidad. Las condiciones de la publicidad
          se explican en los Términos y condiciones y en la Política de cookies.
        </p>
      </LegalSection>

      <LegalSection id="no-oficial" title="3. Proyecto no oficial y marcas de terceros">
        <p>
          <SiteName /> es un <strong>proyecto de fans independiente y no oficial</strong>. No está
          asociado, patrocinado, respaldado ni aprobado por Nintendo Co., Ltd., The Pokémon Company,
          Creatures Inc. ni GAME FREAK inc.
        </p>
        <p>
          Pokémon, los nombres de los Pokémon, sus imágenes y demás elementos relacionados son
          marcas y obras protegidas de sus respectivos titulares (© Nintendo, Creatures Inc., GAME
          FREAK inc., The Pokémon Company). Se mencionan y muestran únicamente con fines
          identificativos, informativos y de entretenimiento, sin ánimo de suplantar ni de
          confundir sobre el origen de la web.
        </p>
        <p>
          Los datos de la Pokédex (estadísticas, tipos, descripciones, movimientos) y las imágenes
          (sprites) proceden del proyecto abierto <a href="https://pokeapi.co" target="_blank" rel="noopener noreferrer">PokéAPI</a>.
          PokéAPI no está relacionado con <SiteName /> y los derechos sobre las imágenes siguen
          perteneciendo a sus titulares originales.
        </p>
      </LegalSection>

      <LegalSection id="propiedad" title="4. Propiedad intelectual e industrial">
        <p>
          Salvo lo indicado en el apartado anterior, el código, el diseño, los textos propios, los
          fondos ilustrados generados para la web y la selección y disposición de contenidos son
          titularidad de <OwnerName /> o se usan con licencia, y están protegidos por el Real
          Decreto Legislativo 1/1996 (Ley de Propiedad Intelectual) y la Ley 17/2001 de Marcas.
        </p>
        <p>
          Puedes usar la web para tu uso personal y privado. No está permitido reproducir,
          distribuir, comunicar públicamente o transformar sus contenidos con fines comerciales,
          ni extraer de forma masiva o automatizada (scraping) sus datos, sin autorización previa.
        </p>
        <p>
          Las tipografías se usan bajo licencia SIL Open Font License. Otros componentes de código
          abierto se usan conforme a sus licencias respectivas.
        </p>
      </LegalSection>

      <LegalSection id="retirada" title="5. Reclamaciones y retirada de contenidos">
        <p>
          Respetamos los derechos de terceros. Si eres titular (o representante) de algún derecho y
          consideras que un contenido de la web lo infringe, o quieres notificar un contenido
          ilícito (por ejemplo, un nombre de usuario ofensivo), escríbenos a <OwnerEmail /> indicando:
        </p>
        <ul>
          <li>tus datos de contacto y, en su caso, la acreditación de la titularidad del derecho;</li>
          <li>la dirección exacta (URL) del contenido y una descripción del problema;</li>
          <li>una explicación de por qué consideras que es ilícito o infractor;</li>
          <li>una declaración de que la información facilitada es exacta y de buena fe.</li>
        </ul>
        <p>
          Revisaremos la notificación con diligencia y, si procede, retiraremos o bloquearemos el
          contenido y te informaremos de la decisión y de sus motivos.
        </p>
      </LegalSection>

      <LegalSection id="responsabilidad" title="6. Responsabilidad">
        <p>
          Trabajamos para que la información de la web sea correcta y esté disponible, pero se
          ofrece de forma gratuita y sin garantía de que esté libre de errores o interrupciones.
          Los datos de la Pokédex se obtienen de fuentes de terceros y pueden contener
          imprecisiones.
        </p>
        <p>
          En la medida permitida por la ley, no seremos responsables de daños derivados de
          interrupciones técnicas, errores en contenidos de terceros o un uso de la web contrario
          a estas condiciones. Nada de lo anterior limita la responsabilidad que no puede
          excluirse legalmente, como la derivada de dolo o negligencia grave, ni los derechos que
          te reconoce la normativa de consumidores.
        </p>
      </LegalSection>

      <LegalSection id="enlaces" title="7. Enlaces a terceros">
        <p>
          La web puede contener enlaces a sitios de terceros (por ejemplo, PokéAPI o, en el futuro,
          anuncios de anunciantes). No controlamos esos sitios ni somos responsables de sus
          contenidos, productos o políticas de privacidad. Conforme al artículo 17 de la LSSI-CE,
          si tenemos conocimiento efectivo de que un enlace conduce a un contenido ilícito,
          lo retiraremos con diligencia.
        </p>
      </LegalSection>

      <LegalSection id="ley" title="8. Legislación y jurisdicción">
        <p>
          Este Aviso legal se rige por la legislación española. Si eres consumidor, podrás acudir a
          los juzgados y tribunales de tu domicilio y conservarás la protección que te otorguen las
          normas imperativas de tu país de residencia. En los demás casos, las partes se someten a
          los juzgados y tribunales del domicilio del titular.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
