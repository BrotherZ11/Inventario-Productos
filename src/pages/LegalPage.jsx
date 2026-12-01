import { ADS_ENABLED, LEGAL, STORE_NAME, WHATSAPP_PHONE } from "../config";
import { LEGAL_PAGES } from "../lib/route";
import Link from "../components/ui/Link";
import { ChevronRightIcon } from "../components/ui/icons";

const UPDATED = "1 de diciembre de 2026";

const whatsappDisplay = `+${WHATSAPP_PHONE}`;

function Owner() {
  return (
    <ul className="list-none space-y-1 pl-0">
      <li>
        <strong>Titular:</strong> {LEGAL.owner || STORE_NAME}
      </li>
      {LEGAL.nif && (
        <li>
          <strong>NIF:</strong> {LEGAL.nif}
        </li>
      )}
      {LEGAL.address && (
        <li>
          <strong>Domicilio:</strong> {LEGAL.address}
        </li>
      )}
      {LEGAL.email && (
        <li>
          <strong>Correo electrónico:</strong>{" "}
          <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
        </li>
      )}
      <li>
        <strong>WhatsApp:</strong> {whatsappDisplay}
      </li>
    </ul>
  );
}

const contact = LEGAL.email
  ? `escribiendo a ${LEGAL.email} o por WhatsApp (${whatsappDisplay})`
  : `por WhatsApp (${whatsappDisplay})`;

function AvisoLegal() {
  return (
    <>
      <h2>1. Datos identificativos</h2>
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de Servicios de la Sociedad de
        la Información y de Comercio Electrónico (LSSI-CE), se informa de los datos del
        titular de este sitio web:
      </p>
      <Owner />

      <h2>2. Objeto</h2>
      <p>
        Este sitio web es un catálogo de productos a la venta. Los pedidos y las consultas
        se realizan por WhatsApp, donde se confirman la disponibilidad, el precio final,
        la entrega y el pago antes de cerrar cualquier venta. Las condiciones aplicables
        están en las <Link to={{ legal: "condiciones" }}>condiciones de venta</Link>.
      </p>

      <h2>3. Propiedad intelectual e industrial</h2>
      <p>
        El diseño y el código de este sitio pertenecen a su titular. Las marcas, nombres
        comerciales y logotipos de los productos (por ejemplo, LEGO, Bosch o Remington)
        pertenecen a sus respectivos propietarios y se mencionan únicamente para
        identificar los productos. Su aparición no implica ninguna relación, patrocinio ni
        respaldo por parte de dichas marcas. Las imágenes de los productos son
        orientativas y pertenecen a sus fabricantes o titulares.
      </p>

      <h2>4. Responsabilidad</h2>
      <p>
        Se procura que la información publicada (descripciones, precios y disponibilidad)
        sea correcta y esté actualizada, pero puede contener errores u omisiones. Ninguna
        venta se cierra sin confirmar antes estos datos con el comprador. El titular no se
        responsabiliza del contenido de los sitios web de terceros a los que se enlace.
      </p>

      <h2>5. Legislación aplicable</h2>
      <p>
        Estas condiciones se rigen por la legislación española. Para cualquier
        controversia con consumidores serán competentes los juzgados y tribunales del
        domicilio del consumidor.
      </p>
    </>
  );
}

function Privacidad() {
  return (
    <>
      <h2>1. Responsable del tratamiento</h2>
      <Owner />

      <h2>2. Qué datos tratamos y para qué</h2>
      <h3>Navegación por la tienda</h3>
      <p>
        Tus favoritos y tus búsquedas recientes se guardan solo en tu propio navegador
        (almacenamiento local). No se envían a ningún servidor y puedes borrarlos en
        cualquier momento desde la configuración de tu navegador.
      </p>
      <h3>Inicio de sesión con Google (opcional)</h3>
      <p>
        Si inicias sesión con Google, recibimos tu nombre, tu correo electrónico y tu foto
        de perfil únicamente para mostrarlos en la cabecera y guardar tus favoritos por
        separado. Estos datos se quedan en tu navegador; no los almacenamos en servidores
        propios. Google trata tus datos según su propia{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          política de privacidad
        </a>
        . Base legal: tu consentimiento al iniciar sesión.
      </p>
      <h3>Consultas y pedidos por WhatsApp</h3>
      <p>
        Cuando nos escribes por WhatsApp tratamos tu número, tu nombre de perfil y los
        mensajes para responder a tu consulta y, en su caso, gestionar el pedido, la
        entrega y el pago. Base legal: la aplicación de medidas precontractuales y la
        ejecución del contrato (art. 6.1.b RGPD). Conservamos estos datos mientras dure la
        relación y, después, durante los plazos que exija la ley (por ejemplo, fiscales).
        WhatsApp es un servicio de Meta Platforms y aplica su propia política de
        privacidad.
      </p>
      <h3>Estadísticas de uso</h3>
      <p>
        Usamos Vercel Web Analytics y Speed Insights para conocer de forma agregada y
        anónima cuántas visitas recibe la web y su rendimiento. No usan cookies ni
        permiten identificarte. Base legal: interés legítimo en mejorar el servicio.
      </p>
      {ADS_ENABLED && (
        <>
          <h3>Publicidad</h3>
          <p>
            Mostramos anuncios de Google AdSense. Google puede usar cookies e
            identificadores para mostrar anuncios y medir su rendimiento, siempre según lo
            que elijas en el mensaje de consentimiento. Más información en{" "}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
            >
              cómo usa Google la información en publicidad
            </a>
            .
          </p>
        </>
      )}

      <h2>3. Destinatarios y transferencias</h2>
      <p>
        No cedemos tus datos a terceros salvo obligación legal. Los proveedores que nos
        prestan servicio son Vercel Inc. (alojamiento web), Google (inicio de sesión
        {ADS_ENABLED ? " y publicidad" : ""}) y Meta (WhatsApp). Algunos están en Estados
        Unidos y ofrecen garantías adecuadas (Marco de Privacidad de Datos UE-EE. UU. o
        cláusulas contractuales tipo de la Comisión Europea).
      </p>

      <h2>4. Tus derechos</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición,
        limitación del tratamiento y portabilidad {contact}. Si consideras que no hemos
        atendido correctamente tu solicitud, puedes reclamar ante la Agencia Española de
        Protección de Datos (
        <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
          www.aepd.es
        </a>
        ).
      </p>

      <h2>5. Menores</h2>
      <p>
        Esta web no está dirigida a menores de 14 años, que no deben facilitarnos datos
        personales.
      </p>
    </>
  );
}

function Cookies() {
  return (
    <>
      <h2>1. ¿Qué son las cookies?</h2>
      <p>
        Son pequeños archivos que un sitio web guarda en tu navegador para recordar
        información sobre tu visita.
      </p>

      <h2>2. Cookies y almacenamiento que usa esta web</h2>
      <ul>
        <li>
          <strong>Almacenamiento local propio (técnico):</strong> guarda tus favoritos,
          tus búsquedas recientes y, si inicias sesión, tu nombre y foto. Es necesario
          para que esas funciones funcionen y no requiere consentimiento.
        </li>
        <li>
          <strong>Google Sign-In (terceros, técnico):</strong> solo si decides iniciar
          sesión, Google usa sus cookies para autenticarte.
        </li>
        <li>
          <strong>Vercel Web Analytics y Speed Insights:</strong> no usan cookies; las
          estadísticas son agregadas y anónimas.
        </li>
        {ADS_ENABLED && (
          <li>
            <strong>Google AdSense (terceros, publicidad):</strong> cookies para mostrar
            anuncios y medir su rendimiento. Solo se usan para anuncios personalizados si
            das tu consentimiento en el mensaje que aparece al entrar.
          </li>
        )}
      </ul>

      <h2>3. Cómo gestionarlas</h2>
      <p>
        Puedes borrar o bloquear las cookies y el almacenamiento local desde la
        configuración de tu navegador (Chrome, Safari, Firefox, Edge…). Si los bloqueas,
        algunas funciones como los favoritos dejarán de funcionar.
      </p>
      {ADS_ENABLED && (
        <p>
          <button
            type="button"
            onClick={() => {
              window.googlefc = window.googlefc || {};
              window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
              window.googlefc.callbackQueue.push(() =>
                window.googlefc.showRevocationMessage?.(),
              );
            }}
            className="rounded-lg bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-700"
          >
            Cambiar mis preferencias de cookies
          </button>
        </p>
      )}
    </>
  );
}

function Condiciones() {
  return (
    <>
      <h2>1. Cómo comprar</h2>
      <p>
        Esta web es un catálogo. Para comprar, pulsa «Pedir por WhatsApp» en el producto
        que te interese. Por WhatsApp te confirmamos la disponibilidad, el precio total y
        la forma de entrega. La compra se cierra cuando ambas partes confirmáis estos
        datos.
      </p>

      <h2>2. Estado de los productos</h2>
      <p>
        Todos los productos son nuevos: se entregan sin abrir, en su caja original
        precintada.
      </p>

      <h2>3. Precios</h2>
      <p>
        Los precios se muestran en euros. El precio tachado es un precio de referencia: el
        precio de venta del producto en Amazon en el momento en que lo adquirimos, que
        puede haber cambiado desde entonces. No es un precio anterior aplicado por esta
        tienda. El porcentaje de descuento se calcula respecto a ese precio de referencia.
      </p>

      <h2>4. Pago</h2>
      <p>
        El pago se realiza por Bizum una vez confirmado el pedido por WhatsApp. No se
        realiza ningún cargo hasta que ambas partes confirmáis la compra.
      </p>

      <h2>5. Entrega y envío</h2>
      <ul>
        <li>
          <strong>Entrega en mano (preferente):</strong> si estás en una zona cercana,
          acordamos contigo el lugar y la hora.
        </li>
        <li>
          <strong>Envío:</strong> si la entrega en mano no es posible, lo enviamos a tu
          domicilio. El coste y el plazo dependen de la zona y se indican antes de
          confirmar el pedido.
        </li>
      </ul>

      <h2>6. Disponibilidad</h2>
      <p>
        Las unidades son limitadas. Si un producto se agota mientras hablamos, te lo
        indicaremos y no se realizará ningún cargo.
      </p>

      <h2>7. Derecho de desistimiento</h2>
      <p>
        Si compras como consumidor a distancia, dispones de 14 días naturales desde la
        entrega para desistir de la compra sin necesidad de justificación, de acuerdo con
        el Real Decreto Legislativo 1/2007 (Ley General para la Defensa de los
        Consumidores y Usuarios). Para ejercerlo, comunícanoslo {contact}; puedes usar el
        modelo de formulario de abajo, aunque no es obligatorio. Te devolveremos el
        importe pagado en un máximo de 14 días desde que recibamos el producto, que debe
        devolverse en buen estado. Salvo que se acuerde otra cosa, los gastos de
        devolución corren a cargo del comprador. No se aplica a productos precintados que,
        por motivos de higiene o salud, se hayan desprecintado tras la entrega.
      </p>
      <h3>Modelo de formulario de desistimiento</h3>
      <p>
        (Solo debe cumplimentar y enviar el presente formulario si desea desistir del
        contrato).
      </p>
      <ul>
        <li>
          A la atención de {LEGAL.owner || "[titular]"}
          {LEGAL.address ? `, ${LEGAL.address}` : ""}
          {LEGAL.email ? `, ${LEGAL.email}` : ""}:
        </li>
        <li>
          Por la presente le comunico/comunicamos (*) que desisto de mi/desistimos de
          nuestro (*) contrato de venta del siguiente bien (*):
        </li>
        <li>Pedido el/recibido el (*):</li>
        <li>Nombre del consumidor o de los consumidores:</li>
        <li>Domicilio del consumidor o de los consumidores:</li>
        <li>
          Firma del consumidor o de los consumidores (solo si el presente formulario se
          presenta en papel):
        </li>
        <li>Fecha:</li>
      </ul>
      <p>(*) Táchese lo que no proceda.</p>

      <h2>8. Garantía</h2>
      <p>
        Los productos cuentan con la garantía legal que corresponda según la normativa de
        consumo. Si un producto llega con un defecto, escríbenos {contact} y te
        ofreceremos la reparación, la sustitución o el reembolso.
      </p>

      <h2>9. Atención al cliente</h2>
      <p>Para cualquier duda o reclamación puedes contactar {contact}.</p>
    </>
  );
}

const CONTENT = {
  "aviso-legal": AvisoLegal,
  privacidad: Privacidad,
  cookies: Cookies,
  condiciones: Condiciones,
};

/** Páginas legales: aviso legal, privacidad, cookies y condiciones de venta. */
export default function LegalPage({ page }) {
  const Content = CONTENT[page];
  return (
    <article className="mx-auto max-w-3xl pt-2 pb-8">
      <nav aria-label="Ruta de navegación" className="mb-2">
        <ol className="flex items-center gap-1 text-sm text-ink-500">
          <li>
            <Link to={{}} className="rounded hover:text-ink-900 hover:underline">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRightIcon className="size-3.5" />
          </li>
          <li aria-current="page" className="text-ink-700">
            {LEGAL_PAGES[page]}
          </li>
        </ol>
      </nav>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink-950 sm:text-4xl">
        {LEGAL_PAGES[page]}
      </h1>
      <p className="mt-1 text-sm text-ink-500">Última actualización: {UPDATED}</p>
      <div className="legal-content mt-8 border-t border-ink-200 pt-8 text-[0.9375rem] leading-relaxed text-ink-700">
        <Content />
      </div>
      <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink-200 pt-6 text-sm">
        {Object.entries(LEGAL_PAGES)
          .filter(([key]) => key !== page)
          .map(([key, label]) => (
            <li key={key}>
              <Link
                to={{ legal: key }}
                className="font-medium text-ink-900 underline decoration-ink-300 underline-offset-4 hover:decoration-ink-900"
              >
                {label}
              </Link>
            </li>
          ))}
      </ul>
    </article>
  );
}
