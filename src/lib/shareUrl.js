// Gestión del parámetro ?shared=<id> que permite enlazar directamente a la
// ficha de un producto.

const PARAM = "shared";
const LEGACY_HASH_PREFIX = "#product-";

export function getSharedProductId() {
  const url = new URL(window.location.href);
  const fromParam = url.searchParams.get(PARAM);
  if (fromParam) return fromParam;
  if (url.hash.startsWith(LEGACY_HASH_PREFIX)) {
    return decodeURIComponent(url.hash.slice(LEGACY_HASH_PREFIX.length));
  }
  return null;
}

export function buildProductShareUrl(id) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set(PARAM, String(id));
  return url.toString();
}

/**
 * Refleja en la URL el producto abierto. Al abrir se añade una entrada al
 * historial para que el botón "atrás" del móvil cierre la ficha.
 */
export function pushSharedProductId(id) {
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, String(id));
  url.hash = "";
  window.history.pushState({ productId: String(id) }, "", url);
}

export function clearSharedProductId() {
  const url = new URL(window.location.href);
  url.searchParams.delete(PARAM);
  if (url.hash.startsWith(LEGACY_HASH_PREFIX)) url.hash = "";
  window.history.replaceState(null, "", url);
}
