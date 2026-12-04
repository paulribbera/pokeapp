import type { Metadata } from 'next';
import Link from 'next/link';
import {
  LegalDocument,
  LegalSection,
  LegalValue,
  OwnerEmail,
  OwnerName,
  SiteName,
} from '@/components/legal/LegalDocument';
import { DATA_PROCESSORS, LEGAL_OWNER, MIN_ACCOUNT_AGE } from '@/config/legal';

export const metadata: Metadata = {
  title: 'Política de privacidad — PokéApp Kanto',
  description:
    'Cómo trata PokéApp Kanto tus datos personales conforme al RGPD y la LOPDGDD, y cómo ejercer tus derechos.',
};

const TOC = [
  { id: 'responsable', title: 'Responsable del tratamiento' },
  { id: 'resumen', title: 'Resumen' },
  { id: 'datos', title: 'Qué datos tratamos' },
  { id: 'finalidades', title: 'Finalidades y bases jurídicas' },
  { id: 'publicidad', title: 'Publicidad y perfiles' },
  { id: 'conservacion', title: 'Plazos de conservación' },
  { id: 'destinatarios', title: 'Destinatarios y proveedores' },
  { id: 'transferencias', title: 'Transferencias internacionales' },
  { id: 'menores', title: 'Menores de edad' },
  { id: 'derechos', title: 'Tus derechos' },
  { id: 'seguridad', title: 'Seguridad' },
  { id: 'cambios', title: 'Cambios en esta política' },
];

export default function PrivacidadPage() {
  return (
    <LegalDocument
      title="Política de privacidad"
      subtitle="Qué datos tratamos, para qué, durante cuánto tiempo y cómo puedes controlarlos."
      toc={TOC}
    >
      <LegalSection id="responsable" title="1. Responsable del tratamiento">
        <ul>
          <li>
            Responsable: <OwnerName />
          </li>
          <li>
            NIF/CIF: <LegalValue value={LEGAL_OWNER.taxId} label="NIF/CIF" />
          </li>
          <li>
            Domicilio: <LegalValue value={LEGAL_OWNER.address} label="Domicilio" />
          </li>
          <li>
            Contacto para privacidad: <OwnerEmail />
          </li>
        </ul>
        <p>
          Por el volumen y la naturaleza de los datos tratados, no estamos obligados a designar un
          Delegado de Protección de Datos. Cualquier consulta sobre privacidad puede dirigirse al
          email anterior.
        </p>
      </LegalSection>

      <LegalSection id="resumen" title="2. Resumen">
        <ul>
          <li>
            Puedes usar <SiteName /> <strong>sin registrarte</strong>: en modo invitado tu
            progreso se queda en tu navegador y no lo recibimos.
          </li>
          <li>
            Si creas una cuenta, solo pedimos lo necesario: <strong>email, contraseña y nombre de
            usuario</strong>.
          </li>
          <li>
            <strong>No vendemos tus datos.</strong> No usamos cookies publicitarias ni de análisis
            sin tu consentimiento previo.
          </li>
          <li>
            Puedes acceder a tus datos, corregirlos, descargarlos o borrarlos cuando quieras.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="datos" title="3. Qué datos tratamos">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Datos</th>
                <th>Origen</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Modo invitado</td>
                <td>
                  Progreso, saldo virtual y preferencia de tema guardados en el almacenamiento
                  local de tu navegador.
                </td>
                <td>
                  Tu navegador. <strong>No se envían a nuestros servidores.</strong>
                </td>
              </tr>
              <tr>
                <td>Cuenta</td>
                <td>
                  Email, contraseña (guardada cifrada mediante hash; nunca la vemos), nombre de
                  usuario, identificador interno y fechas de alta y último acceso.
                </td>
                <td>Tú, al registrarte.</td>
              </tr>
              <tr>
                <td>Progreso de juego</td>
                <td>
                  Pokécuartos, tiradas, caramelos, experiencia, Pokémon desbloqueados, medallas,
                  intentos y rachas de minijuegos, resultados de la ruleta.
                </td>
                <td>Generados al jugar con tu cuenta.</td>
              </tr>
              <tr>
                <td>Datos técnicos</td>
                <td>
                  Dirección IP, tipo de navegador y dispositivo, páginas solicitadas, fecha y hora,
                  y registros de errores.
                </td>
                <td>Tu dispositivo, automáticamente al conectarte.</td>
              </tr>
              <tr>
                <td>Comunicaciones</td>
                <td>Los datos que incluyas al escribirnos (email, mensaje).</td>
                <td>Tú.</td>
              </tr>
              <tr>
                <td>Publicidad (cuando se active)</td>
                <td>
                  Identificadores de cookies o del dispositivo, IP, ubicación aproximada (país o
                  ciudad), interacciones con anuncios y tus preferencias de consentimiento.
                </td>
                <td>Tu dispositivo, a través de las redes publicitarias, solo con tu consentimiento cuando sea necesario.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          No pedimos ni tratamos categorías especiales de datos (salud, ideología, etc.). Te
          pedimos que no las incluyas en tu nombre de usuario ni en tus mensajes.
        </p>
      </LegalSection>

      <LegalSection id="finalidades" title="4. Finalidades y bases jurídicas">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Finalidad</th>
                <th>Base jurídica (RGPD)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Crear y gestionar tu cuenta, guardar y sincronizar tu progreso, mostrar tu nombre en clasificaciones.</td>
                <td>Ejecución del contrato: los Términos y condiciones que aceptas (art. 6.1.b).</td>
              </tr>
              <tr>
                <td>Enviarte emails necesarios del servicio: verificación, recuperación de contraseña, avisos de cambios relevantes o de cuenta inactiva.</td>
                <td>Ejecución del contrato (art. 6.1.b).</td>
              </tr>
              <tr>
                <td>Garantizar la seguridad, prevenir trampas, fraude publicitario y abusos, y corregir errores.</td>
                <td>Interés legítimo en proteger el servicio y a sus usuarios (art. 6.1.f).</td>
              </tr>
              <tr>
                <td>Atender tus consultas y solicitudes de derechos.</td>
                <td>Obligación legal (art. 6.1.c) e interés legítimo (art. 6.1.f).</td>
              </tr>
              <tr>
                <td>Mostrar publicidad personalizada y medir anuncios mediante cookies.</td>
                <td>Tu consentimiento (art. 6.1.a y art. 22.2 LSSI-CE), que puedes retirar en cualquier momento.</td>
              </tr>
              <tr>
                <td>Analítica de uso para mejorar la web (si se activa en el futuro).</td>
                <td>Tu consentimiento (art. 6.1.a), salvo métodos exentos que no identifiquen al usuario.</td>
              </tr>
              <tr>
                <td>Cumplir obligaciones legales y atender requerimientos de autoridades.</td>
                <td>Obligación legal (art. 6.1.c).</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          No te enviaremos comunicaciones comerciales por email sin tu consentimiento expreso. No
          tomamos decisiones basadas únicamente en tratamientos automatizados que produzcan efectos
          jurídicos sobre ti o te afecten significativamente. El resultado aleatorio de la ruleta
          no se basa en tu perfil.
        </p>
      </LegalSection>

      <LegalSection id="publicidad" title="5. Publicidad y perfiles">
        <p>
          <SiteName /> se financiará con anuncios de redes publicitarias de terceros, como{' '}
          <strong>Google AdSense</strong> (Google Ireland Limited). Cuando se active:
        </p>
        <ul>
          <li>
            Antes de cargar cualquier cookie o tecnología publicitaria no exenta, te mostraremos
            un <strong>panel de consentimiento</strong> conforme al marco de transparencia y
            consentimiento de IAB Europe (TCF), con opciones para aceptar, rechazar o configurar
            por finalidades y proveedores. Rechazar será tan fácil como aceptar.
          </li>
          <li>
            Con tu consentimiento, las redes podrán crear un perfil con tu actividad para mostrarte
            anuncios personalizados. Sin él, podrán mostrarse anuncios no personalizados basados
            en el contexto de la página y en tu ubicación aproximada.
          </li>
          <li>
            Las redes publicitarias pueden actuar como responsables independientes de los datos
            que obtienen. Google explica cómo usa la información en{' '}
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
              policies.google.com/technologies/partner-sites
            </a>{' '}
            y puedes gestionar tus preferencias en{' '}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
              Mi centro de anuncios
            </a>
            .
          </li>
          <li>
            No mostraremos anuncios basados en perfiles a usuarios que sepamos que son menores de
            edad.
          </li>
          <li>
            Puedes cambiar o retirar tu consentimiento en cualquier momento desde el enlace
            «Configurar cookies» del pie de página. La lista actualizada de proveedores estará
            disponible en ese panel y en la <Link href="/legal/cookies">Política de cookies</Link>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="conservacion" title="6. Plazos de conservación">
        <ul>
          <li>
            <strong>Datos de cuenta y progreso</strong>: mientras mantengas la cuenta. Si la
            eliminas, se borran en un plazo máximo de 30 días, salvo copias de seguridad, que se
            sobrescriben en su ciclo normal (como máximo 90 días).
          </li>
          <li>
            <strong>Cuentas inactivas</strong>: se eliminan tras 24 meses sin actividad, previo aviso
            por email.
          </li>
          <li>
            <strong>Registros técnicos y de seguridad</strong>: el tiempo indicado por nuestros
            proveedores de alojamiento, normalmente no más de 90 días, salvo que se necesiten para
            investigar un incidente.
          </li>
          <li>
            <strong>Comunicaciones y solicitudes de derechos</strong>: el tiempo necesario para
            atenderlas y, después, bloqueadas durante los plazos de prescripción de posibles
            responsabilidades (hasta 3 años, conforme al art. 32 LOPDGDD).
          </li>
          <li>
            <strong>Consentimiento de cookies</strong>: guardamos tu elección hasta 13 meses; después
            te la volveremos a pedir.
          </li>
          <li>
            <strong>Modo invitado</strong>: en tu navegador, hasta que lo borres.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="destinatarios" title="7. Destinatarios y proveedores">
        <p>
          No cedemos tus datos a terceros salvo obligación legal. Para prestar el servicio
          contamos con proveedores que tratan datos por nuestra cuenta (encargados del
          tratamiento), con contratos que les obligan a protegerlos y a no usarlos para fines
          propios:
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Proveedor</th>
                <th>Servicio</th>
                <th>Ubicación</th>
              </tr>
            </thead>
            <tbody>
              {Object.values(DATA_PROCESSORS).map((p) => (
                <tr key={p.name}>
                  <td>{p.name}</td>
                  <td>{p.role}</td>
                  <td>{p.location}</td>
                </tr>
              ))}
              <tr>
                <td>Redes publicitarias (p. ej., Google Ireland Ltd.)</td>
                <td>Servir y medir anuncios (cuando se active, según tu consentimiento)</td>
                <td>UE, con posibles transferencias a EE. UU.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Al ver la Pokédex, tu navegador descarga las imágenes de los Pokémon directamente del
          repositorio público de PokéAPI alojado en GitHub, lo que implica que GitHub recibe tu
          dirección IP para servir esas imágenes. También podremos comunicar datos a jueces,
          tribunales, la Agencia Española de Protección de Datos u otras autoridades cuando la ley
          lo exija.
        </p>
      </LegalSection>

      <LegalSection id="transferencias" title="8. Transferencias internacionales">
        <p>
          Algunos proveedores se encuentran fuera del Espacio Económico Europeo. En esos casos las
          transferencias se amparan en garantías adecuadas del Capítulo V del RGPD:
        </p>
        <ul>
          {Object.values(DATA_PROCESSORS).map((p) => (
            <li key={p.name}>
              <strong>{p.name}</strong>: {p.safeguard}
            </li>
          ))}
        </ul>
        <p>Puedes pedirnos más información sobre estas garantías en <OwnerEmail />.</p>
      </LegalSection>

      <LegalSection id="menores" title="9. Menores de edad">
        <p>
          Para crear una cuenta debes tener al menos {MIN_ACCOUNT_AGE} años. Los menores de{' '}
          {MIN_ACCOUNT_AGE} años solo pueden registrarse con el consentimiento de quien ejerza su
          patria potestad o tutela. Si eres madre, padre o tutor y crees que tu hijo o hija nos ha
          facilitado datos sin tu consentimiento, escríbenos y los eliminaremos. El modo invitado no
          requiere facilitar datos personales.
        </p>
      </LegalSection>

      <LegalSection id="derechos" title="10. Tus derechos">
        <p>Puedes ejercer en cualquier momento y de forma gratuita los derechos de:</p>
        <ul>
          <li><strong>Acceso</strong>: saber qué datos tuyos tratamos.</li>
          <li><strong>Rectificación</strong>: corregir datos inexactos.</li>
          <li><strong>Supresión</strong>: pedir que borremos tus datos.</li>
          <li><strong>Oposición</strong>: oponerte a tratamientos basados en interés legítimo.</li>
          <li><strong>Limitación</strong>: pedir que suspendamos un tratamiento en ciertos casos.</li>
          <li><strong>Portabilidad</strong>: recibir tus datos en un formato estructurado y de uso común.</li>
          <li>
            <strong>Retirar tu consentimiento</strong> (por ejemplo, el de publicidad), sin que
            afecte a la licitud del tratamiento anterior.
          </li>
        </ul>
        <p>
          Escríbenos a <OwnerEmail /> desde el email de tu cuenta, indicando el derecho que
          quieres ejercer. Si no podemos verificar tu identidad, podremos pedirte información
          adicional. Responderemos en el plazo de <strong>un mes</strong>, ampliable en dos meses
          más en casos complejos, avisándote de ello.
        </p>
        <p>
          Si consideras que no hemos atendido correctamente tus derechos, puedes presentar una
          reclamación ante la <strong>Agencia Española de Protección de Datos</strong> (
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">www.aepd.es</a>
          ) o ante la autoridad de control de tu país de residencia en la UE.
        </p>
      </LegalSection>

      <LegalSection id="seguridad" title="11. Seguridad">
        <p>
          Aplicamos medidas técnicas y organizativas adecuadas al riesgo: conexiones cifradas
          (HTTPS), contraseñas almacenadas con hash, reglas de seguridad a nivel de fila en la base
          de datos para que cada usuario solo acceda a sus datos, claves de administración
          guardadas fuera del código público y acceso restringido a los sistemas. Si se produjera
          una brecha de seguridad que suponga un riesgo para tus derechos, lo notificaremos a la
          AEPD en un plazo de 72 horas y, cuando el riesgo sea alto, también a ti.
        </p>
      </LegalSection>

      <LegalSection id="cambios" title="12. Cambios en esta política">
        <p>
          Actualizaremos esta política cuando incorporemos nuevas funciones o proveedores (por
          ejemplo, al activar la publicidad o la analítica). Publicaremos siempre la versión
          vigente con su fecha y, si el cambio es relevante, te avisaremos en la web o por email
          antes de que se aplique. Si un nuevo tratamiento requiere tu consentimiento, te lo
          pediremos.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
