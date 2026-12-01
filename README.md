# Caza Ofertas — tienda online

Tienda web que lee el inventario directamente de una hoja de Google Sheets.
Todo el catálogo se vende por debajo de su precio original.

- **Portada**: propuesta de valor, Productos Top, compra por categoría,
  novedades y productos por menos de 20 €.
- **Productos Top**: primero productos de marcas muy conocidas (LEGO, Bosch,
  Huawei, Real Madrid…), luego marcas reconocidas en su sector y después lo más
  vendible por precio y descuento. Ver [`brands.js`](src/catalog/brands.js) y
  [`ranking.js`](src/catalog/ranking.js); se puede forzar con la columna `Top`.
- **Buscador** con sugerencias en vivo, búsquedas recientes y navegación por
  teclado. Tolera tildes, plurales, palabras en cualquier orden, sinónimos
  («cascos» → auriculares) y erratas («auriculres» → auriculares).
- **Listados** con filtros combinables por **marca** (varias a la vez, con
  buscador), precio y categoría (dentro de una búsqueda), orden y paginación.
  Cada opción muestra cuántos productos quedarían. En escritorio los filtros
  van en una columna lateral; en el móvil, en un panel que se abre con
  «Filtros».
- **Marcas**: se detecta la marca de cada producto a partir del título (ver
  [`productBrand.js`](src/catalog/productBrand.js)). Se puede buscar una marca
  en el buscador, entrar desde «Compra por marca» en la portada o desde la
  ficha de un producto («Ver los 12 productos de JUNSUN»).
- **Ficha de producto** con ahorro, descripción completa, productos
  relacionados, compartir y pedido por WhatsApp.
- Favoritos (por usuario con Google Sign-In), navegación inferior en móvil y
  URLs para todo (el botón «atrás» y los enlaces compartidos funcionan).

**Stack:** React 19 · Vite 8 · Tailwind CSS 4 · React Compiler · Vitest · ESLint 10 · Prettier

## Puesta en marcha

Requiere Node.js 20.19 o superior.

```bash
npm install
cp .env.example .env   # y rellena los valores
npm run dev
```

### Variables de entorno

| Variable                                                                       | Obligatoria | Descripción                                                                 |
| ------------------------------------------------------------------------------ | ----------- | --------------------------------------------------------------------------- |
| `SHEET_ID`                                                                     | Sí          | ID de la hoja (la parte entre `/d/` y `/edit`). Sin `VITE_`: no es público. |
| `SHEET_NAME`                                                                   | No          | Nombre de la pestaña. Si se omite se usa la primera.                        |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`           | Recomendado | Cuenta de servicio para leer la hoja siendo **privada** (ver abajo).        |
| `VITE_GOOGLE_CLIENT_ID`                                                        | No          | Client ID de OAuth para "Iniciar sesión con Google". Sin él no se muestra.  |
| `VITE_WHATSAPP_PHONE`                                                          | No          | Número para las consultas (`34600…`; 9 cifras sin prefijo = España).        |
| `VITE_STORE_NAME`                                                              | No          | Nombre de la tienda (por defecto «Caza Ofertas»).                           |
| `VITE_SITE_URL`                                                                | No          | Dominio público si no es el de producción de Vercel (`https://…`).          |
| `VITE_LEGAL_OWNER`, `VITE_LEGAL_NIF`, `VITE_LEGAL_ADDRESS`, `VITE_LEGAL_EMAIL` | Recomendado | Datos del titular para el aviso legal y la privacidad.                      |
| `VITE_GOOGLE_SITE_VERIFICATION`                                                | No          | Código de verificación de Google Search Console.                            |
| `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_SLOT`                                     | No          | Activa los anuncios de Google AdSense (`ca-pub-…` y el id del bloque).      |

La hoja la lee **solo el servidor**, y la web descarga de `/api/catalog`
únicamente los productos disponibles y los campos públicos (nombre, categoría,
precios, foto, fecha, marca). Nada más de la hoja (números de pedido, notas,
productos no disponibles…) llega al navegador.

**Hoja privada (recomendado).** En Google Cloud crea una cuenta de servicio,
descarga su clave JSON y configura `GOOGLE_SERVICE_ACCOUNT_EMAIL`
(`client_email`) y `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (`private_key`). Activa
la API de Google Sheets en ese proyecto, comparte la hoja con ese correo como
**lector** y quita el acceso «Cualquier persona con el enlace». Sin cuenta de
servicio, la hoja debe estar compartida como «Cualquier persona con el enlace
puede ver».

### Columnas esperadas en la hoja

| Columna                | Uso                                                                                      |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `ASIN`                 | Identificador único del producto                                                         |
| `Name`                 | Nombre                                                                                   |
| `Categoria`            | Categoría                                                                                |
| `Precio Venta`         | Precio actual (número o texto tipo `12,50`)                                              |
| `Consideration Amount` | Precio original; si es mayor se muestra el descuento                                     |
| `Foto`                 | URL de la imagen                                                                         |
| `Disponible`           | `Sí` (o casilla marcada): a la venta · `V`: se muestra como vendido · otro valor: oculto |
| `Order Date`           | Fecha de alta; ordena la sección "Novedades"                                             |
| `Top` (opcional)       | Con `Sí`, el producto aparece siempre en Productos Top                                   |
| `Marca` (opcional)     | Corrige la marca detectada automáticamente                                               |

La correspondencia se define en [`src/catalog/productMapper.js`](src/catalog/productMapper.js).

## Scripts

| Comando           | Qué hace                                       |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo                         |
| `npm run build`   | Compilación de producción en `dist/`           |
| `npm run preview` | Sirve la compilación de producción             |
| `npm test`        | Tests unitarios (Vitest)                       |
| `npm run lint`    | ESLint (incluye las reglas del React Compiler) |
| `npm run format`  | Formatea con Prettier (ordena clases Tailwind) |
| `npm run check`   | Lint + formato + tests + build (ideal para CI) |

## Estructura

```
src/
├── main.jsx, App.jsx        # Punto de entrada y composición de la tienda
├── index.css                # Tailwind + tema (fuente, color de marca)
├── config/                  # Variables de entorno y constantes
├── lib/                     # Utilidades sin React
│   ├── format.js            #   precios, fechas, texto
│   ├── route.js             #   estado de navegación ⇄ URL
│   ├── googleSheets.js      #   descarga y parseo de la hoja
│   └── googleIdentity.js    #   carga de Google Sign-In
├── seo/                     # Metadatos SEO (compartidos con api/page.js)
├── catalog/                 # Reglas de negocio (puras y testeadas)
│   ├── productMapper.js     #   fila de la hoja → producto (limpieza de datos)
│   ├── search.js            #   motor de búsqueda
│   ├── brands.js            #   marcas conocidas y productos muy demandados
│   ├── productBrand.js      #   marca de cada producto (filtro por marca)
│   ├── ranking.js           #   atractivo comercial y Productos Top
│   └── catalog.js           #   vistas, filtros, orden, paginación
├── hooks/                   # Productos, sesión, favoritos, navegación
├── components/
│   ├── layout/              # Cabecera, pie, barra inferior móvil, usuario
│   ├── home/                # Secciones de la portada
│   ├── catalog/             # Buscador, categorías, filtros, orden, paginación
│   ├── product/             # Tarjeta, rejilla, ficha, precio, compartir
│   └── ui/                  # Iconos, enlaces, carrusel, estados vacío/error
└── pages/                   # Portada, listados, páginas legales y 404
api/                         # Funciones de Vercel: páginas con SEO, sitemap, feed, robots, ads.txt
middleware.js                # Envía la portada a api/page (es un archivo estático)
```

## Publicación en Vercel

El proyecto se despliega desde la rama `main`. [`vercel.json`](vercel.json)
configura:

- **Rutas limpias** (`/producto/<id>/<nombre>`, `/categoria/<slug>`, `/top`…).
  Todas pasan por [`api/page.js`](api/page.js), que devuelve la web con el
  título, la descripción, la imagen, la URL canónica y los datos estructurados
  (schema.org `Product`, `Offer`, `BreadcrumbList`) de esa página. Así Google y
  las vistas previas de WhatsApp/Facebook/X muestran el producto con su foto y
  precio. La respuesta se cachea 15 minutos en la CDN. La portada llega a la
  misma función a través de [`middleware.js`](middleware.js), porque las
  reglas de `vercel.json` no se aplican a archivos que existen (`index.html`).
- **`/sitemap.xml`** ([`api/sitemap.js`](api/sitemap.js)) con todas las fichas,
  categorías y secciones, generado al momento desde la hoja.
- **`/feed.xml`** ([`api/feed.js`](api/feed.js)): catálogo de productos en el
  formato de Google Merchant Center, válido también para Meta (Facebook,
  Instagram y catálogo de WhatsApp Business, con `/feed.xml?canal=meta`) y
  Pinterest. Solo incluye el precio de venta (sin precio tachado).
- **`/api/catalog`** ([`api/catalog.js`](api/catalog.js)): el catálogo que
  descarga la web (solo productos disponibles y campos públicos), cacheado 5
  minutos en la CDN. `index.html` lo precarga a la vez que el código.
- **`/robots.txt`** y **`/ads.txt`** (este último solo con AdSense configurado).
- Las funciones se ejecutan en París (`cdg1`), cerca de los clientes.
- Cabeceras de seguridad y caché larga para `/assets`.

Las variables de entorno se configuran en Vercel → _Settings_ → _Environment
Variables_ (las mismas `VITE_*` del `.env`) y requieren un nuevo despliegue.

### Después del primer despliegue

1. **Google Search Console**: añade la web, verifica con
   `VITE_GOOGLE_SITE_VERIFICATION` y envía `https://<dominio>/sitemap.xml`.
2. **Datos legales**: rellena `VITE_LEGAL_*` (aviso legal y privacidad).
3. **Google Merchant Center** (fichas gratuitas en Google Shopping): añade
   `https://<dominio>/feed.xml` como fuente de productos programada.
4. **Meta Commerce Manager** (Instagram, Facebook, WhatsApp Business): crea un
   catálogo con la fuente de datos `https://<dominio>/feed.xml?canal=meta`.
5. **Anuncios (opcional)**: solicita Google AdSense con la URL de la web. Cuando
   te aprueben, configura `VITE_ADSENSE_CLIENT` y `VITE_ADSENSE_SLOT`, y activa
   en AdSense → _Privacidad y mensajes_ el mensaje de consentimiento (CMP) para
   la UE, obligatorio para mostrar anuncios en España.

## Notas

- La marca de cada producto sale de: la columna `Marca` si existe; una marca
  conocida de `brands.js`; o la primera palabra del título si parece una
  marca (no es una palabra común en español, una medida ni una sigla como
  «LED», y casi no aparece en medio de otros títulos). Los productos sin marca
  clara (≈20 %, artículos genéricos) no aparecen en el filtro.
- Al cargar la hoja se normalizan los datos: las categorías que solo difieren
  en tildes o mayúsculas se unifican (y se muestran con tildes), las filas
  idénticas se agrupan como unidades del mismo producto, los ASIN repetidos de
  productos distintos reciben un sufijo (`B0XXXX~2`), las fotos que no son URL
  («no hay», «CANCELADO»…) se descartan y un precio 0 se muestra como
  "Consultar precio".
- URLs: `/`, `/top`, `/novedades`, `/catalogo`, `/favoritos`,
  `/categoria/<slug>`, `/buscar?q=…`, `/producto/<id>/<nombre>` y las páginas
  legales; los listados admiten `sort`, `price`, `marca` (`?marca=ugreen,xega`)
  y `page`. Los enlaces antiguos
  (`/?shared=<id>`, `/?cat=…`) siguen funcionando y se convierten a los nuevos.
- El login con Google solo funciona en los orígenes autorizados del Client ID
  (Google Cloud Console → Credenciales → _Orígenes autorizados de JavaScript_).
  Para desarrollo añade `http://localhost:5173`.

- Los favoritos se guardan en `localStorage`, separados por usuario
  (`favorites_<sub>`) o como anónimos (`favorites_anon`).
- Las fichas se abren encima del listado; el botón "atrás" las cierra. Si un
  producto ya no está disponible se muestra un aviso (y la URL devuelve 404).
- Vercel Web Analytics y Speed Insights están integrados (sin cookies).
