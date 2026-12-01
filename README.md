# Caza Ofertas — tienda online

Tienda web que lee el inventario directamente de una hoja de Google Sheets.
Todo el catálogo se vende por debajo de su precio original.

- **Portada**: propuesta de valor, Productos Top, compra por categoría,
  novedades y productos por menos de 20 €.
- **Productos Top**: selección automática de lo que más fácil se vende (ver
  [`src/catalog/ranking.js`](src/catalog/ranking.js)); se puede forzar con la
  columna `Top`.
- **Buscador** con sugerencias en vivo, búsquedas recientes y navegación por
  teclado. Tolera tildes, plurales, palabras en cualquier orden, sinónimos
  («cascos» → auriculares) y erratas («auriculres» → auriculares).
- **Listados** con filtro por precio, por categoría dentro de una búsqueda,
  orden y paginación.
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

| Variable                | Obligatoria | Descripción                                                                |
| ----------------------- | ----------- | -------------------------------------------------------------------------- |
| `VITE_SHEET_ID`         | Sí          | ID de la hoja (la parte entre `/d/` y `/edit` en su URL).                  |
| `VITE_SHEET_NAME`       | No          | Nombre de la pestaña. Si se omite se usa la primera.                       |
| `VITE_GOOGLE_CLIENT_ID` | No          | Client ID de OAuth para "Iniciar sesión con Google". Sin él no se muestra. |
| `VITE_WHATSAPP_PHONE`   | No          | Número para las consultas (`34600…`; 9 cifras sin prefijo = España).       |
| `VITE_STORE_NAME`       | No          | Nombre de la tienda (por defecto «Caza Ofertas»).                          |

La hoja debe estar compartida como **"Cualquier persona con el enlace puede ver"**.

### Columnas esperadas en la hoja

| Columna                | Uso                                                     |
| ---------------------- | ------------------------------------------------------- |
| `ASIN`                 | Identificador único del producto                        |
| `Name`                 | Nombre                                                  |
| `Categoria`            | Categoría                                               |
| `Precio Venta`         | Precio actual (número o texto tipo `12,50`)             |
| `Consideration Amount` | Precio original; si es mayor se muestra el descuento    |
| `Foto`                 | URL de la imagen                                        |
| `Disponible`           | Solo se muestran las filas con `Sí` (o casilla marcada) |
| `Order Date`           | Fecha de alta; ordena la sección "Novedades"            |
| `Top` (opcional)       | Con `Sí`, el producto aparece siempre en Productos Top  |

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
├── catalog/                 # Reglas de negocio (puras y testeadas)
│   ├── productMapper.js     #   fila de la hoja → producto (limpieza de datos)
│   ├── search.js            #   motor de búsqueda
│   ├── ranking.js           #   atractivo comercial y Productos Top
│   └── catalog.js           #   vistas, filtros, orden, paginación
├── hooks/                   # Productos, sesión, favoritos, navegación
├── components/
│   ├── layout/              # Cabecera, pie, barra inferior móvil, usuario
│   ├── home/                # Secciones de la portada
│   ├── catalog/             # Buscador, categorías, filtros, orden, paginación
│   ├── product/             # Tarjeta, rejilla, ficha, precio, compartir
│   └── ui/                  # Iconos, enlaces, carrusel, estados vacío/error
└── pages/                   # HomePage (portada) y CatalogPage (listados)
```

## Notas

- Al cargar la hoja se normalizan los datos: las categorías que solo difieren
  en tildes o mayúsculas se unifican (y se muestran con tildes), las filas
  idénticas se agrupan como unidades del mismo producto, los ASIN repetidos de
  productos distintos reciben un sufijo (`B0XXXX~2`), las fotos que no son URL
  («no hay», «CANCELADO»…) se descartan y un precio 0 se muestra como
  "Consultar precio".
- URLs: `?view=top|new|all|favorites`, `?cat=…`, `?q=…`, más `sort`, `price`,
  `page` y `shared=<id>` para la ficha abierta.
- El login con Google solo funciona en los orígenes autorizados del Client ID
  (Google Cloud Console → Credenciales → _Orígenes autorizados de JavaScript_).
  Para desarrollo añade `http://localhost:5173`.

- Los favoritos se guardan en `localStorage`, separados por usuario
  (`favorites_<sub>`) o como anónimos (`favorites_anon`).
- Los enlaces `?shared=<id>` abren directamente la ficha del producto; el botón
  "atrás" del navegador la cierra. Si el producto ya no está disponible se
  muestra un aviso.
- Vercel Web Analytics está integrado (`@vercel/analytics`).
