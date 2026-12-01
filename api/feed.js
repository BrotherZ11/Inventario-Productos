// /feed.xml: catálogo de productos en el formato de Google Merchant Center
// (RSS 2.0 con el espacio de nombres g:). Sirve, sin cambios, para:
// - Google Merchant Center → fichas gratuitas en Google Shopping e Imágenes.
// - Meta Commerce Manager → tienda de Facebook/Instagram y catálogo de
//   WhatsApp Business (usar /feed.xml?canal=meta, que siempre lleva marca).
// - Pinterest → pines de producto.
//
// Solo lleva el precio de venta: no se envía "sale_price" porque el precio
// tachado de la tienda es un precio de referencia, no uno anterior propio.
import { productPath } from "../src/lib/route.js";
import { feedBrand } from "./_lib/feedBrand.js";
import { CDN_CACHE, STORE_NAME, getOrigin, loadCatalog } from "./_lib/store.js";

const escapeXml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const truncate = (text, max) =>
  text.length <= max ? text : `${text.slice(0, max - 1)}…`;

export async function GET(request) {
  const origin = getOrigin(request);
  const forMeta = new URL(request.url).searchParams.get("canal") === "meta";
  let catalog;
  try {
    catalog = await loadCatalog();
  } catch (error) {
    console.error("Feed: no se pudo cargar el catálogo", error);
    return new Response("Feed no disponible temporalmente", {
      status: 503,
      headers: { "retry-after": "600" },
    });
  }

  const items = catalog.products
    // Google y Meta exigen precio e imagen. Los vendidos no se anuncian.
    .filter((p) => !p.sold && p.price != null && p.price > 0 && p.image)
    .map((p) => {
      const link = `${origin}${productPath(p)}`;
      // Meta exige marca; en Google es opcional para productos genéricos.
      const brand = feedBrand(p) ?? (forMeta ? STORE_NAME : null);
      const fields = [
        ["g:id", p.id],
        ["title", truncate(p.title, 150)],
        ["description", truncate(`${p.title}. Categoría: ${p.category}.`, 5000)],
        ["link", link],
        ["g:image_link", p.image],
        ["g:availability", "in stock"],
        ["g:condition", "new"],
        ["g:price", `${p.price.toFixed(2)} EUR`],
        ["g:product_type", p.category],
      ];
      if (brand) fields.push(["g:brand", brand]);
      return `<item>${fields.map(([tag, value]) => `<${tag}>${escapeXml(value)}</${tag}>`).join("")}</item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${escapeXml(STORE_NAME)}</title>
<link>${escapeXml(`${origin}/`)}</link>
<description>${escapeXml(`Catálogo de ${STORE_NAME}`)}</description>
${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": CDN_CACHE,
    },
  });
}

export { GET as HEAD };
