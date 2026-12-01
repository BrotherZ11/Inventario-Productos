// /sitemap.xml: todas las páginas indexables (portada, secciones, categorías
// y fichas de producto), generado al momento a partir de la hoja.
import { buildUrl, LEGAL_PAGES, makeRoute, productPath } from "../src/lib/route.js";
import { CDN_CACHE, getOrigin, loadCatalog } from "./_lib/store.js";

const escapeXml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const isoDate = (d) => d.toISOString().slice(0, 10);

export async function GET(request) {
  const origin = getOrigin(request);
  let catalog;
  try {
    catalog = await loadCatalog();
  } catch (error) {
    console.error("Sitemap: no se pudo cargar el catálogo", error);
    return new Response("Sitemap no disponible temporalmente", {
      status: 503,
      headers: { "retry-after": "600" },
    });
  }

  const newest = catalog.products.reduce(
    (max, p) => (p.date && p.date > max ? p.date : max),
    new Date(0),
  );
  const today = isoDate(newest.getTime() > 0 ? newest : new Date());

  const entries = [
    { loc: "/", lastmod: today, priority: "1.0", changefreq: "daily" },
    ...["top", "new", "all"].map((view) => ({
      loc: buildUrl(makeRoute({ view })),
      lastmod: today,
      priority: "0.8",
      changefreq: "daily",
    })),
    ...catalog.categories.map((c) => ({
      loc: buildUrl(makeRoute({ cat: c.name })),
      lastmod: today,
      priority: "0.7",
      changefreq: "daily",
    })),
    ...catalog.products.map((p) => ({
      loc: productPath(p),
      lastmod: p.date ? isoDate(p.date) : today,
      priority: "0.6",
      changefreq: "weekly",
      image: p.image,
      title: p.shortTitle,
    })),
    ...Object.keys(LEGAL_PAGES).map((key) => ({
      loc: `/${key}`,
      priority: "0.2",
      changefreq: "yearly",
    })),
  ];

  const urls = entries
    .map((e) => {
      const parts = [`<loc>${escapeXml(origin + e.loc)}</loc>`];
      if (e.lastmod) parts.push(`<lastmod>${e.lastmod}</lastmod>`);
      parts.push(
        `<changefreq>${e.changefreq}</changefreq>`,
        `<priority>${e.priority}</priority>`,
      );
      if (e.image) {
        parts.push(
          `<image:image><image:loc>${escapeXml(e.image)}</image:loc><image:title>${escapeXml(e.title)}</image:title></image:image>`,
        );
      }
      return `<url>${parts.join("")}</url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": CDN_CACHE,
    },
  });
}

export { GET as HEAD };
