// Estado de navegación de la tienda reflejado en la URL, para que el botón
// "atrás" funcione, se pueda recargar y se puedan compartir enlaces.
//
//   /                         portada
//   /?view=top|new|all|favorites
//   /?cat=Electronica          categoría
//   /?q=auriculares&cat=…      búsqueda (la categoría actúa como filtro)
//   &sort=…&price=…&page=…     orden, franja de precio y página
//   &shared=<id>               ficha de producto abierta (nombre heredado)

const PRODUCT_PARAM = "shared";
const LEGACY_HASH_PREFIX = "#product-";
const VALID_VIEWS = new Set(["top", "new", "all", "favorites"]);

/**
 * @typedef {object} Route
 * @property {string} q
 * @property {string|null} cat
 * @property {string|null} view
 * @property {string} sort
 * @property {string} price
 * @property {number} page
 * @property {string|null} product
 */

/** @returns {Route} */
export function parseRoute(search = "", hash = "") {
  const params = new URLSearchParams(search);
  const view = params.get("view");
  const page = Number.parseInt(params.get("page") ?? "", 10);

  let product = params.get(PRODUCT_PARAM);
  if (!product && hash.startsWith(LEGACY_HASH_PREFIX)) {
    product = decodeURIComponent(hash.slice(LEGACY_HASH_PREFIX.length));
  }

  return {
    q: (params.get("q") ?? "").trim(),
    cat: params.get("cat") || null,
    view: VALID_VIEWS.has(view) ? view : null,
    sort: params.get("sort") ?? "",
    price: params.get("price") ?? "",
    page: Number.isFinite(page) && page > 1 ? page : 1,
    product: product || null,
  };
}

/** Construye el `?query` de una ruta (omitiendo los valores por defecto). */
export function buildSearch(route) {
  const params = new URLSearchParams();
  if (route.q) params.set("q", route.q);
  if (route.cat) params.set("cat", route.cat);
  if (route.view && !route.q && !route.cat) params.set("view", route.view);
  if (route.sort) params.set("sort", route.sort);
  if (route.price) params.set("price", route.price);
  if (route.page > 1) params.set("page", String(route.page));
  if (route.product) params.set(PRODUCT_PARAM, route.product);
  const s = params.toString();
  return s ? `?${s}` : "";
}

/** Ruta vacía (portada) con los cambios indicados. */
export function makeRoute(changes = {}) {
  return {
    q: "",
    cat: null,
    view: null,
    sort: "",
    price: "",
    page: 1,
    product: null,
    ...changes,
  };
}

/** Enlace absoluto a la ficha de un producto, para compartir. */
export function buildProductShareUrl(id) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set(PRODUCT_PARAM, String(id));
  return url.toString();
}
