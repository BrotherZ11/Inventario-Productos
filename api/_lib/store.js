// Utilidades compartidas por las funciones de Vercel (api/*.js).
// Reutilizan las mismas reglas del catálogo que la web.
import { rowsToProducts } from "../../src/catalog/productMapper.js";
import { getCategories, getStoreStats } from "../../src/catalog/catalog.js";
import { fetchSheetRows, fetchSheetRowsWithToken } from "../../src/lib/googleSheets.js";
import { getAccessToken, serviceAccountFromEnv } from "./googleAuth.js";

export const STORE_NAME = process.env.VITE_STORE_NAME || "Caza Ofertas";

// La hoja se configura SIN el prefijo VITE_ para que su ID nunca llegue al
// navegador (Vite publica en la web todas las variables VITE_*). Se aceptan
// las antiguas VITE_SHEET_* mientras se migra la configuración de Vercel.
const SHEET_ID = process.env.SHEET_ID || process.env.VITE_SHEET_ID;
const SHEET_NAME = process.env.SHEET_NAME || process.env.VITE_SHEET_NAME;

const CACHE_MS = 5 * 60 * 1000;
let cache = null; // { at, promise }

/**
 * Filas de la hoja, con caché en memoria de 5 minutos por instancia (además,
 * las respuestas se cachean en la CDN de Vercel). Con una cuenta de servicio
 * configurada la hoja puede ser privada (ver googleAuth.js).
 */
export function loadSheetRows() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.promise;
  const account = serviceAccountFromEnv();
  const promise = account
    ? getAccessToken(account).then((token) =>
        fetchSheetRowsWithToken(SHEET_ID, SHEET_NAME, token),
      )
    : fetchSheetRows(SHEET_ID, SHEET_NAME);
  cache = { at: Date.now(), promise };
  // Si falla, no se guarda en caché para reintentar en la siguiente petición.
  promise.catch(() => {
    if (cache?.promise === promise) cache = null;
  });
  return promise;
}

let derived = null; // { rows, catalog }: se recalcula solo si cambian las filas

/** Productos de la hoja, con sus categorías y cifras. */
export async function loadCatalog() {
  const rows = await loadSheetRows();
  if (derived?.rows !== rows) {
    const products = rowsToProducts(rows);
    derived = {
      rows,
      catalog: {
        products,
        categories: getCategories(products),
        stats: getStoreStats(products),
      },
    };
  }
  return derived.catalog;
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

/**
 * Caché del catálogo que descarga la web: 5 min fresco en la CDN (los cambios
 * de la hoja se ven en pocos minutos) y hasta 1 día sirviendo el anterior
 * mientras se actualiza, para que nadie espere a Google.
 */
export const CATALOG_CACHE =
  "public, max-age=0, s-maxage=300, stale-while-revalidate=86400";
