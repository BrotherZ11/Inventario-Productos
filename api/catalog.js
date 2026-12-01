// /api/catalog: el catálogo que descarga la web.
//
// Antes, cada visitante descargaba la hoja de Google completa (1,5 MB, con
// números de pedido y productos no disponibles) y el ID de la hoja iba en el
// código público. Ahora la hoja solo la lee el servidor, y aquí se publican
// únicamente los productos disponibles y los campos que la web necesita
// (ver toPublicCatalog). La CDN de Vercel lo sirve en milisegundos.
import { toPublicCatalog } from "../src/catalog/productMapper.js";
import { CATALOG_CACHE, loadSheetRows } from "./_lib/store.js";

let serialized = null; // { rows, body }: se reutiliza mientras no cambien las filas

export async function GET() {
  try {
    const rows = await loadSheetRows();
    if (serialized?.rows !== rows) {
      serialized = { rows, body: JSON.stringify(toPublicCatalog(rows)) };
    }
    return new Response(serialized.body, {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": CATALOG_CACHE,
      },
    });
  } catch (error) {
    console.error("Catálogo: no se pudo leer la hoja", error);
    return new Response(JSON.stringify({ error: "Catálogo no disponible" }), {
      status: 503,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "retry-after": "60",
      },
    });
  }
}

export { GET as HEAD };
