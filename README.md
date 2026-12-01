# Inventario de Productos

Catálogo web de productos que lee el inventario directamente de una hoja de
Google Sheets. Permite navegar por categorías, buscar, ordenar, guardar
favoritos (por usuario con Google Sign-In), compartir productos y contactar por
WhatsApp.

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
├── main.jsx, App.jsx        # Punto de entrada
├── index.css                # Tailwind + tema (fuente, animaciones)
├── config/                  # Variables de entorno y constantes
├── lib/                     # Utilidades sin React
│   ├── format.js            #   precios, fechas, texto
│   ├── googleSheets.js      #   descarga y parseo de la hoja
│   ├── googleIdentity.js    #   carga de Google Sign-In
│   └── shareUrl.js          #   enlace ?shared=<id>
├── catalog/                 # Reglas de negocio (puras y testeadas)
│   ├── productMapper.js     #   fila de la hoja → producto
│   └── catalog.js           #   categorías, búsqueda, orden, paginación
├── hooks/                   # Estado: productos, sesión, favoritos, ficha abierta
├── components/
│   ├── layout/              # Cabecera, menú de usuario, botón de Google
│   ├── catalog/             # Categorías, búsqueda, orden, paginación
│   ├── product/             # Tarjeta, rejilla, ficha, compartir, precio
│   └── ui/                  # Iconos y estados vacío/error
└── pages/Home.jsx           # Composición de la página
```

## Notas

- Al cargar la hoja se normalizan los datos: las categorías que solo difieren
  en tildes o mayúsculas se unifican, los ASIN repetidos reciben un sufijo
  (`B0XXXX~2`) y un precio 0 se muestra como "Consultar precio".
- El login con Google solo funciona en los orígenes autorizados del Client ID
  (Google Cloud Console → Credenciales → _Orígenes autorizados de JavaScript_).
  Para desarrollo añade `http://localhost:5173`.

- Los favoritos se guardan en `localStorage`, separados por usuario
  (`favorites_<sub>`) o como anónimos (`favorites_anon`).
- Los enlaces `?shared=<id>` abren directamente la ficha del producto; el botón
  "atrás" del navegador la cierra.
- Vercel Web Analytics está integrado (`@vercel/analytics`).
