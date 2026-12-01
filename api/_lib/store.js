// Utilidades compartidas por las funciones de Vercel (api/*.js).
// Reutilizan las mismas reglas del catálogo que la web.
import { rowsToProducts } from "../../src/catalog/productMapper.js";
import { getCategories, getStoreStats } from "../../src/catalog/catalog.js";
import { fetchSheetRows } from "../../src/lib/googleSheets.js";

export const STORE_NAME = process.env.VITE_STORE_NAME || "Caza Ofertas";

const CACHE_MS = 10 * 60 * 1000;
let cache = null; // { at, promise }

/**
 * Productos de la hoja, con caché en memoria de 10 minutos por instancia
 * (además, las respuestas se cachean en la CDN de Vercel).
 */
export function loadCatalog() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.promise;
  const promise = fetchSheetRows(
    process.env.VITE_SHEET_ID,
    process.env.VITE_SHEET_NAME,
  ).then((rows) => {
    const products = rowsToProducts(rows);
    return {
      products,
      categories: getCategories(products),
      stats: getStoreStats(products),
    };
  });
  cache = { at: Date.now(), promise };
  // Si falla, no se guarda en caché para reintentar en la siguiente petición.
  promise.catch(() => {
    if (cache?.promise === promise) cache = null;
  });
  return promise;
}

/** Origen público (https://dominio) para URLs canónicas y absolutas. */
export function getOrigin(request) {
  const configured = process.env.VITE_SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return `https://${production}`;
  return new URL(request.url).origin;
}

/** Cabeceras de caché para la CDN: 15 min frescas y hasta 1 día sirviendo la anterior. */
export const CDN_CACHE = "public, max-age=0, s-maxage=900, stale-while-revalidate=86400";
