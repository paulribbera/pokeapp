import type { Metadata } from 'next';
import Link from 'next/link';
import {
  LegalDocument,
  LegalSection,
  OwnerEmail,
  OwnerName,
  SiteName,
} from '@/components/legal/LegalDocument';
import { MIN_ACCOUNT_AGE } from '@/config/legal';
import { SIGN_IN_BONUS_TICKETS } from '@/types/trainer';

export const metadata: Metadata = {
  title: 'Términos y condiciones — PokéApp Kanto',
  description:
    'Condiciones de uso de PokéApp Kanto: cuentas, economía virtual, minijuegos, ruleta y publicidad.',
};

const TOC = [
  { id: 'aceptacion', title: 'Aceptación y prestador' },
  { id: 'servicio', title: 'Descripción del servicio' },
  { id: 'edad', title: 'Edad mínima' },
  { id: 'cuentas', title: 'Modo invitado y cuentas' },
  { id: 'conducta', title: 'Nombres de usuario y conducta' },
  { id: 'economia', title: 'Economía virtual' },
  { id: 'ruleta', title: 'Ruleta de desbloqueo' },
  { id: 'minijuegos', title: 'Minijuegos, retos y clasificaciones' },
  { id: 'publicidad', title: 'Publicidad' },
  { id: 'propiedad', title: 'Propiedad intelectual' },
  { id: 'disponibilidad', title: 'Disponibilidad y cambios del servicio' },
  { id: 'baja', title: 'Baja, suspensión y cancelación' },
  { id: 'responsabilidad', title: 'Responsabilidad' },
  { id: 'modificaciones', title: 'Modificación de estos términos' },
  { id: 'ley', title: 'Ley aplicable y reclamaciones' },
];

export default function TerminosPage() {
  return (
    <LegalDocument
      title="Términos y condiciones"
      subtitle="Las reglas del juego: qué puedes hacer en PokéApp Kanto y qué nos comprometemos a hacer nosotros."
      toc={TOC}
    >
      <LegalSection id="aceptacion" title="1. Aceptación y prestador">
        <p>
          Estos Términos y condiciones regulan el uso de <SiteName />, prestado por <OwnerName />{' '}
          (datos completos en el <Link href="/legal/aviso-legal">Aviso legal</Link>). Al usar la
          web, en modo invitado o con cuenta, aceptas estos términos. Si no estás de acuerdo, no
          utilices el servicio.
        </p>
        <p>
          Estos términos se complementan con la <Link href="/legal/privacidad">Política de privacidad</Link>{' '}
          y la <Link href="/legal/cookies">Política de cookies</Link>. Si alguna función tiene
          reglas propias (por ejemplo, un evento temporal), se mostrarán antes de participar y
          prevalecerán para esa función.
        </p>
      </LegalSection>

      <LegalSection id="servicio" title="2. Descripción del servicio">
        <p>
          <SiteName /> es un servicio <strong>gratuito</strong> de entretenimiento sobre los 151
          Pokémon de Kanto. Incluye, o incluirá progresivamente, las siguientes funciones:
        </p>
        <ul>
          <li>
            <strong>Pokédex</strong>: consulta de información, estadísticas, movimientos y sonidos
            de los Pokémon.
          </li>
          <li>
            <strong>Minijuegos</strong>: PokéWordle (reto diario y partidas ilimitadas), «¿Quién es
            ese Pokémon?» (silueta y grito), «Mayor o menor» (comparación de estadísticas) y «Reto
            de Gimnasios» (medallas), entre otros que puedan añadirse.
          </li>
          <li>
            <strong>Ruleta de desbloqueo</strong>: tiradas con las que se desbloquean Pokémon para
            tu colección (véase el apartado 7).
          </li>
          <li>
            <strong>Mochila y perfil</strong>: medallas, caramelos, estadísticas personales y
            sincronización de tu progreso.
          </li>
          <li>
            <strong>Cuentas de usuario</strong>: para guardar tu progreso en la nube.
          </li>
        </ul>
        <p>
          Las funciones marcadas como «Pronto» aún no están disponibles. Su descripción es
          orientativa y puede cambiar antes de su lanzamiento.
        </p>
      </LegalSection>

      <LegalSection id="edad" title="3. Edad mínima">
        <p>
          Puedes usar el modo invitado a cualquier edad, ya que no nos facilita datos personales.
          Para <strong>crear una cuenta</strong> debes tener al menos <strong>{MIN_ACCOUNT_AGE} años</strong>{' '}
          (artículo 7 de la Ley Orgánica 3/2018, de Protección de Datos). Si eres menor de esa
          edad, solo podrás crear una cuenta con el consentimiento de tu madre, padre o tutor
          legal, que será responsable de supervisar el uso.
        </p>
        <p>
          Si detectamos que una cuenta pertenece a un menor de {MIN_ACCOUNT_AGE} años sin dicho
          consentimiento, podremos suspenderla y borrar sus datos.
        </p>
      </LegalSection>

      <LegalSection id="cuentas" title="4. Modo invitado y cuentas">
        <h3>Modo invitado</h3>
        <p>
          Puedes jugar sin registrarte. Tu progreso se guarda solo en el almacenamiento local de tu
          navegador. Si borras los datos del navegador, usas otro dispositivo o navegas en modo
          privado, <strong>ese progreso puede perderse</strong> y no podremos recuperarlo, porque
          no lo recibimos.
        </p>
        <h3>Cuenta de usuario</h3>
        <ul>
          <li>Debes facilitar datos veraces y un email del que seas titular.</li>
          <li>
            Eres responsable de mantener tu contraseña en secreto y de la actividad realizada con
            tu cuenta. Avísanos si sospechas un acceso no autorizado.
          </li>
          <li>La cuenta es personal e intransferible. No está permitido venderla ni cederla.</li>
          <li>
            Al crear la cuenta podrás trasladar a ella el progreso de tu modo invitado en ese
            navegador.
          </li>
          <li>
            El premio de bienvenida por crear cuenta (+{SIGN_IN_BONUS_TICKETS} tiradas) se concede{' '}
            <strong>una sola vez por persona</strong>. Crear cuentas múltiples para obtenerlo
            varias veces es un incumplimiento de estos términos.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="conducta" title="5. Nombres de usuario y conducta">
        <p>Al usar <SiteName /> te comprometes a no:</p>
        <ul>
          <li>
            elegir nombres de usuario ofensivos, discriminatorios, sexuales, violentos, que
            suplanten a otra persona o marca, o que incluyan datos personales de terceros;
          </li>
          <li>
            usar bots, scripts, herramientas de automatización o modificaciones del cliente para
            obtener ventajas, recursos o resultados en los juegos;
          </li>
          <li>
            aprovechar errores (bugs) de forma deliberada en lugar de comunicarlos, ni manipular
            peticiones al servidor o el almacenamiento local para alterar tu saldo o tu colección
            en la cuenta;
          </li>
          <li>
            intentar acceder sin permiso a sistemas, cuentas o datos ajenos, sobrecargar el
            servicio o interferir en su funcionamiento;
          </li>
          <li>
            extraer de forma masiva los contenidos de la web, ni usarla con fines comerciales sin
            autorización;
          </li>
          <li>generar de forma fraudulenta impresiones o clics en los anuncios.</li>
        </ul>
        <p>
          Podremos cambiar un nombre de usuario que incumpla estas normas, revertir recursos
          obtenidos de forma indebida y, en casos graves o reiterados, suspender la cuenta
          conforme al apartado 12.
        </p>
      </LegalSection>

      <LegalSection id="economia" title="6. Economía virtual">
        <p>
          En <SiteName /> existen elementos virtuales como <strong>Pokécuartos</strong>,{' '}
          <strong>tiradas de Pokéball</strong>, <strong>caramelos</strong>, puntos de experiencia,
          rachas, medallas y Pokémon desbloqueados (en conjunto, «elementos virtuales»). Respecto
          a ellos:
        </p>
        <ul>
          <li>
            Se obtienen <strong>exclusivamente jugando</strong> (minijuegos, retos diarios,
            premios y eventos). <strong>No se venden ni se pueden comprar con dinero real.</strong>
          </li>
          <li>
            <strong>No tienen valor económico</strong> ni son dinero electrónico. No se pueden
            canjear por dinero, bienes o servicios, ni vender, intercambiar o transferir a otras
            personas, dentro o fuera de la web.
          </li>
          <li>
            No son de tu propiedad: te concedemos una licencia personal, limitada y revocable para
            usarlos dentro del servicio conforme a estos términos.
          </li>
          <li>
            Podemos ajustar el equilibrio del juego (precios virtuales, recompensas, rarezas) para
            mejorar la experiencia. Si un cambio reduce de forma significativa elementos que ya
            tienes, lo avisaremos previamente en la web.
          </li>
          <li>
            Si por un error técnico recibes elementos indebidos, podremos corregir el saldo.
          </li>
        </ul>
        <p>
          Si en el futuro se ofreciera algún contenido de pago, se haría con condiciones de
          contratación específicas, información previa sobre precios y probabilidades, y
          respetando tus derechos como consumidor (incluido el derecho de desistimiento cuando
          proceda). Nunca se aplicarán a compras estos términos sin que los aceptes expresamente.
        </p>
      </LegalSection>

      <LegalSection id="ruleta" title="7. Ruleta de desbloqueo">
        <p>
          La Ruleta (Pokéball, Super Ball, Ultra Ball, Master Ball y posibles variantes, incluida la
          aparición de Pokémon «shiny») permite gastar tiradas o Pokécuartos para desbloquear un
          Pokémon al azar para tu colección.
        </p>
        <ul>
          <li>
            Antes de cada tirada se mostrarán las <strong>probabilidades</strong> de cada categoría
            de rareza. El resultado se determina por un generador aleatorio en nuestros servidores
            y no depende de tu historial ni de tu perfil.
          </li>
          <li>
            Solo se usan elementos virtuales obtenidos jugando, que no tienen valor económico, y
            los premios tampoco lo tienen. Por ello la ruleta <strong>no constituye un juego de
            azar con apuesta</strong> en el sentido de la Ley 13/2011, de regulación del juego.
          </li>
          <li>
            Si alguna vez se pudieran obtener tiradas mediante pago, se cumplirán previamente las
            normas aplicables de protección de consumidores y menores, y estos términos se
            actualizarán.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="minijuegos" title="8. Minijuegos, retos y clasificaciones">
        <ul>
          <li>
            El reto diario de PokéWordle se renueva cada día según el horario indicado en el
            juego. Los intentos de un día no se pueden repetir para mejorar el resultado.
          </li>
          <li>
            Las rachas, estadísticas y posibles clasificaciones se calculan con los datos de tu
            cuenta. En modo invitado se guardan solo en tu navegador.
          </li>
          <li>
            Si se publican clasificaciones o rankings, en ellos solo aparecerá tu nombre de
            usuario, nunca tu email. Podremos excluir resultados obtenidos mediante trampas.
          </li>
          <li>
            Los minijuegos no ofrecen premios con valor económico, salvo que unas bases
            específicas de un concurso o sorteo digan lo contrario.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="publicidad" title="9. Publicidad">
        <p>
          Para mantener <SiteName /> gratis, la web <strong>mostrará anuncios</strong> servidos
          por redes publicitarias de terceros (por ejemplo, Google AdSense). Al respecto:
        </p>
        <ul>
          <li>
            Los anuncios estarán <strong>claramente identificados como «Publicidad»</strong> y
            separados del contenido de la web, conforme al artículo 20 de la LSSI-CE y a la Ley
            34/1988, General de Publicidad.
          </li>
          <li>
            Los anuncios <strong>personalizados</strong> (basados en tu actividad o intereses) solo
            se mostrarán si das tu <strong>consentimiento</strong> en el panel de cookies, que
            puedes retirar en cualquier momento. Sin consentimiento podrás ver anuncios no
            personalizados o limitados. Más información en la{' '}
            <Link href="/legal/cookies">Política de cookies</Link>.
          </li>
          <li>
            No mostraremos anuncios personalizados basados en perfiles a usuarios que sepamos que
            son menores de edad, y configuraremos las redes publicitarias para bloquear
            categorías inadecuadas para un público joven (por ejemplo, juegos de azar, alcohol,
            contenido sexual o citas).
          </li>
          <li>
            El contenido de cada anuncio es responsabilidad del anunciante. Al hacer clic en un
            anuncio saldrás de <SiteName />, y cualquier compra o relación con el anunciante se
            regirá por sus propias condiciones. Si ves un anuncio inapropiado, avísanos en{' '}
            <OwnerEmail /> y lo bloquearemos.
          </li>
          <li>
            En el futuro podremos ofrecer <strong>anuncios con recompensa</strong>: vídeos
            opcionales que podrás ver voluntariamente a cambio de elementos virtuales. Serán
            siempre opcionales, se indicará la recompensa antes de verlos y no afectarán a tu
            progreso si decides no verlos.
          </li>
          <li>
            Nunca vincularemos el acceso a funciones básicas a aceptar anuncios personalizados.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="propiedad" title="10. Propiedad intelectual">
        <p>
          <SiteName /> es un proyecto de fans no oficial. Pokémon y sus elementos pertenecen a
          Nintendo, Creatures Inc., GAME FREAK inc. y The Pokémon Company. Los derechos sobre el
          código, el diseño y los textos propios de la web se detallan en el{' '}
          <Link href="/legal/aviso-legal">Aviso legal</Link>. Estos términos no te ceden ningún
          derecho de propiedad intelectual más allá del uso personal del servicio.
        </p>
      </LegalSection>

      <LegalSection id="disponibilidad" title="11. Disponibilidad y cambios del servicio">
        <p>
          <SiteName /> está en desarrollo activo. Podemos añadir, modificar o retirar funciones,
          y realizar paradas por mantenimiento. Procuraremos avisar con antelación de los
          cambios relevantes. Si decidimos cerrar el servicio, lo anunciaremos en la web con al
          menos 30 días de antelación y te daremos la posibilidad de solicitar una copia de tus
          datos.
        </p>
      </LegalSection>

      <LegalSection id="baja" title="12. Baja, suspensión y cancelación">
        <ul>
          <li>
            Puedes dejar de usar la web cuando quieras y <strong>eliminar tu cuenta</strong> desde
            tu perfil (cuando la función esté disponible) o escribiendo a <OwnerEmail />. Al
            eliminarla se borrarán tu progreso y tus elementos virtuales, sin que proceda
            compensación alguna, ya que no tienen valor económico.
          </li>
          <li>
            Podremos suspender o cancelar una cuenta que incumpla gravemente estos términos. Salvo
            que no sea posible o pueda perjudicar una investigación, te informaremos del motivo y
            podrás presentar alegaciones en <OwnerEmail />, que revisaremos de forma motivada.
          </li>
          <li>
            Las cuentas inactivas durante más de 24 meses podrán eliminarse, previo aviso por email
            con al menos 30 días de antelación.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="responsabilidad" title="13. Responsabilidad">
        <p>
          El servicio se ofrece gratuitamente y «tal cual». No garantizamos que esté siempre
          disponible ni libre de errores, ni la exactitud completa de los datos de la Pokédex,
          que proceden de fuentes de terceros. No respondemos de la pérdida de progreso del modo
          invitado causada por el borrado de datos del navegador.
        </p>
        <p>
          Estas limitaciones no se aplican cuando la ley no lo permite: en particular, no
          excluyen nuestra responsabilidad por dolo o negligencia grave, ni limitan los derechos
          que te reconoce el Real Decreto Legislativo 1/2007, General para la Defensa de los
          Consumidores y Usuarios.
        </p>
      </LegalSection>

      <LegalSection id="modificaciones" title="14. Modificación de estos términos">
        <p>
          Podemos actualizar estos términos para reflejar nuevas funciones (como la publicidad o
          los minijuegos) o cambios legales. Publicaremos la nueva versión con su fecha. Si el
          cambio es relevante, lo avisaremos en la web y, si tienes cuenta, por email, con al menos{' '}
          <strong>15 días</strong> de antelación. Si no estás de acuerdo, podrás eliminar tu
          cuenta antes de que entre en vigor.
        </p>
      </LegalSection>

      <LegalSection id="ley" title="15. Ley aplicable y reclamaciones">
        <p>
          Estos términos se rigen por la legislación española. Si eres consumidor, podrás
          presentar reclamaciones ante los juzgados de tu domicilio y conservarás la protección de
          las normas imperativas de tu país de residencia en la Unión Europea. También puedes
          acudir a los servicios de consumo de tu comunidad autónoma.
        </p>
        <p>
          Antes de cualquier reclamación te animamos a escribirnos a <OwnerEmail />: intentaremos
          resolverlo de forma amistosa en el menor tiempo posible.
        </p>
        <p>
          Si alguna cláusula se declarase nula, el resto de los términos seguirá siendo válido.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
