// Estado de navegación de la tienda reflejado en la URL, para que el botón
// "atrás" funcione, se pueda recargar, compartir enlaces y que los buscadores
// indexen cada página.
//
//   /                              portada
//   /top  /novedades  /catalogo  /favoritos
//   /categoria/<slug>              categoría
//   /buscar?q=auriculares&cat=…    búsqueda (la categoría actúa como filtro)
//   …?sort=…&price=…&marca=…&page=… orden, precio, marcas y página
//   /producto/<id>/<slug>          ficha de producto
//   /aviso-legal  /privacidad  /cookies  /condiciones
//   /difundir                      publicaciones del día para WhatsApp (no indexada)
//
// Los enlaces antiguos (/?shared=<id>, /?cat=…, /?view=…, /?q=…, #product-<id>)
// se siguen entendiendo y la app los convierte a la forma nueva.
import { slugify } from "./format.js";

const LEGACY_PRODUCT_PARAM = "shared";
/** Página interna con las publicaciones del día (ver PromoPage.jsx). */
export const PROMO_PATH = "difundir";
const LEGACY_HASH_PREFIX = "#product-";

/** Vistas fijas ⇄ ruta. */
export const VIEW_PATHS = {
  top: "top",
  new: "novedades",
  all: "catalogo",
  favorites: "favoritos",
};

/** Páginas legales ⇄ ruta. */
export const LEGAL_PAGES = {
  "aviso-legal": "Aviso legal",
  privacidad: "Política de privacidad",
  cookies: "Política de cookies",
  condiciones: "Condiciones de venta",
};

const PATH_TO_VIEW = Object.fromEntries(
  Object.entries(VIEW_PATHS).map(([view, path]) => [path, view]),
);

/**
 * @typedef {object} Route
 * @property {string} q
 * @property {string|null} cat        Nombre o slug de la categoría.
 * @property {string|null} view       "top" | "new" | "all" | "favorites"
 * @property {string} sort
 * @property {string} price
 * @property {string[]} brands       Slugs de las marcas elegidas (?marca=a,b).
 * @property {number} page
 * @property {string|null} product    Id del producto abierto.
 * @property {string} [productSlug]   Nombre del producto para la URL.
 * @property {string|null} legal      Clave de LEGAL_PAGES.
 * @property {boolean} promo          Página /difundir.
 * @property {boolean} notFound       La ruta no existe.
 */

/** Ruta vacía (portada) con los cambios indicados. */
export function makeRoute(changes = {}) {
  return {
    q: "",
    cat: null,
    view: null,
    sort: "",
    price: "",
    brands: [],
    page: 1,
    product: null,
    legal: null,
    promo: false,
    notFound: false,
    ...changes,
  };
}

function readListParams(params) {
  const page = Number.parseInt(params.get("page") ?? "", 10);
  return {
    sort: params.get("sort") ?? "",
    price: params.get("price") ?? "",
    brands: parseBrands(params.get("marca")),
    page: Number.isFinite(page) && page > 1 ? page : 1,
  };
}

/** «ugreen,xega» → ["ugreen", "xega"] (sin repetidos ni vacíos). */
function parseBrands(value) {
  const list = String(value ?? "")
    .split(",")
    .map((b) => slugify(b))
    .filter(Boolean);
  return [...new Set(list)];
}

const decode = (segment) => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

/**
 * Interpreta una URL. `background` es la página que había debajo de una ficha
 * abierta desde la propia tienda (se guarda en el historial).
 * @returns {Route}
 */
export function parseLocation(pathname = "/", search = "", hash = "", background = null) {
  const params = new URLSearchParams(search);
  const segments = pathname.split("/").filter(Boolean).map(decode);
  // /index.html es la propia portada (la usa el servidor como plan B).
  if (segments.length === 1 && segments[0] === "index.html") segments.pop();
  const list = readListParams(params);

  if (segments.length === 0) {
    // Portada, o un enlace antiguo con parámetros.
    const legacyView = params.get("view");
    let product = params.get(LEGACY_PRODUCT_PARAM);
    if (!product && hash.startsWith(LEGACY_HASH_PREFIX)) {
      product = decode(hash.slice(LEGACY_HASH_PREFIX.length));
    }
    return makeRoute({
      ...list,
      q: (params.get("q") ?? "").trim(),
      cat: params.get("cat") || null,
      view: VIEW_PATHS[legacyView] ? legacyView : null,
      product: product || null,
    });
  }

  const [first, second, third] = segments;

  if (first === "producto" && second) {
    return makeRoute({
      ...(background ?? {}),
      product: second,
      productSlug: third,
    });
  }
  if (first === "categoria" && second && segments.length === 2) {
    return makeRoute({ ...list, cat: second });
  }
  if (first === "buscar" && segments.length === 1) {
    return makeRoute({
      ...list,
      q: (params.get("q") ?? "").trim(),
      cat: params.get("cat") || null,
      view: params.get("q") ? null : "all",
    });
  }
  if (PATH_TO_VIEW[first] && segments.length === 1) {
    return makeRoute({ ...list, view: PATH_TO_VIEW[first] });
  }
  if (LEGAL_PAGES[first] && segments.length === 1) {
    return makeRoute({ legal: first });
  }
  if (first === PROMO_PATH && segments.length === 1) {
    return makeRoute({ promo: true });
  }
  return makeRoute({ notFound: true });
}

/** Ruta del navegador (path + query) de una ruta de la tienda. */
export function buildUrl(route) {
  if (route.product) {
    const slug = route.productSlug ? `/${route.productSlug}` : "";
    return `/producto/${encodeURIComponent(route.product)}${slug}`;
  }
  if (route.legal) return `/${route.legal}`;
  if (route.promo) return `/${PROMO_PATH}`;

  const params = new URLSearchParams();
  let path = "/";
  if (route.q) {
    path = "/buscar";
    params.set("q", route.q);
    if (route.cat) params.set("cat", slugify(route.cat));
  } else if (route.cat) {
    path = `/categoria/${slugify(route.cat)}`;
  } else if (route.view && VIEW_PATHS[route.view]) {
    path = `/${VIEW_PATHS[route.view]}`;
  }
  if (path !== "/") {
    if (route.sort) params.set("sort", route.sort);
    if (route.price) params.set("price", route.price);
    if (route.brands?.length) params.set("marca", route.brands.join(","));
    if (route.page > 1) params.set("page", String(route.page));
  }
  // Las comas se dejan sin codificar para que ?marca=a,b sea legible.
  const query = params.toString().replace(/%2C/gi, ",");
  return query ? `${path}?${query}` : path;
}

/** Ruta de la ficha de un producto. */
export function productPath(product) {
  return buildUrl(
    makeRoute({
      product: product.id,
      productSlug: slugify(product.shortTitle ?? product.title),
    }),
  );
}

/** URL canónica de la web (configurable; por defecto, el dominio actual). */
export function siteOrigin() {
  // Solo se ejecuta en el navegador. Se lee la variable por su nombre (ver
  // config/index.js) para no publicar el resto de variables VITE_*.
  const configured = import.meta.env.VITE_SITE_URL;
  return (configured || window.location.origin).replace(/\/+$/, "");
}

/** Enlace absoluto a la ficha de un producto, para compartir. */
export function buildProductShareUrl(product) {
  return `${siteOrigin()}${productPath(product)}`;
}
