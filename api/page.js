// Sirve la web (index.html) con los metadatos SEO de cada página ya puestos:
// título, descripción, imagen, URL canónica y datos estructurados. Así los
// buscadores y las vistas previas de WhatsApp, Facebook o X muestran el
// producto aunque no ejecuten JavaScript. También incluye un resumen en HTML
// del contenido (producto o lista de productos) que React sustituye al cargar.
//
// vercel.json redirige aquí todas las rutas de la tienda salvo los archivos
// estáticos; la portada llega a través de middleware.js.
import {
  VIEWS,
  findCategory,
  findProduct,
  selectListing,
} from "../src/catalog/catalog.js";
import { getTopProducts } from "../src/catalog/ranking.js";
import { formatNumber, formatPrice } from "../src/lib/format.js";
import { buildUrl, makeRoute, parseLocation, productPath } from "../src/lib/route.js";
import { escapeHtml, getPageMeta, renderHeadTags } from "../src/seo/meta.js";
import { CDN_CACHE, STORE_NAME, getOrigin, loadCatalog } from "./_lib/store.js";

const TEMPLATE_MS = 5 * 60 * 1000;
let template = null; // { at, html }

/** index.html de este mismo despliegue (con las rutas de los assets). */
async function loadTemplate(request) {
  if (template && Date.now() - template.at < TEMPLATE_MS) return template.html;
  const url = new URL("/index.html", request.url);
  const res = await fetch(url, { headers: { "x-from-page-fn": "1" } });
  if (!res.ok) throw new Error(`index.html → HTTP ${res.status}`);
  const html = await res.text();
  if (!html.includes('<div id="root">')) throw new Error("index.html inesperado");
  template = { at: Date.now(), html };
  return html;
}

const PRERENDER_STYLE =
  "<style>.pre{font-family:system-ui,sans-serif;max-width:72rem;margin:0 auto;padding:1.5rem 1rem;color:#1e293b}.pre img{max-width:16rem;height:auto}.pre ul{columns:2;padding-left:1.2rem}.pre a{color:#c2410c}</style>";

/** Resumen en HTML del contenido de la página, para quien no ejecute JS. */
function renderBody({ route, product, category, catalog }) {
  const link = (href, text) => `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;
  const productItem = (p) =>
    `<li>${link(productPath(p), p.shortTitle)} — ${p.sold ? "Vendido" : escapeHtml(formatPrice(p.price) ?? "Consultar precio")}</li>`;

  if (product) {
    const price = formatPrice(product.price);
    const original = formatPrice(product.originalPrice);
    return `<main class="pre">
<p>${link("/", STORE_NAME)} › ${link(buildUrl(makeRoute({ cat: product.category })), product.category)}</p>
<h1>${escapeHtml(product.shortTitle)}</h1>
${product.image ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.shortTitle)}" width="400" height="400" />` : ""}
<p><strong>${escapeHtml(price ?? "Consultar precio")}</strong>${product.discount != null ? ` <s>${escapeHtml(original)}</s> (-${product.discount} %)` : ""}</p>
${product.sold ? "<p><strong>Vendido</strong></p>" : ""}
${product.brand ? `<p>Marca: ${escapeHtml(product.brand.name)}</p>` : ""}
<p>${escapeHtml(product.title)}</p>
</main>`;
  }

  const categoriesNav = `<h2>Categorías</h2>
<ul>${catalog.categories
    .map((c) => `<li>${link(buildUrl(makeRoute({ cat: c.name })), c.name)}</li>`)
    .join("")}</ul>`;
  const { stats } = catalog;

  // Portada: presentación, Productos Top, novedades y categorías.
  const isHome =
    !route.q &&
    !route.cat &&
    !route.view &&
    !route.legal &&
    !route.promo &&
    !route.notFound;
  if (isHome) {
    const top = getTopProducts(catalog.products, 24, {
      perCategory: 2,
      brandAcrossCategories: true,
    });
    const latest = selectListing({ products: catalog.products, view: "new" }).items;
    return `<main class="pre">
<h1>${escapeHtml(STORE_NAME)}: productos nuevos y precintados${stats.maxDiscount ? ` hasta un ${stats.maxDiscount} %` : ""} más baratos que en Amazon</h1>
<p>${formatNumber(stats.total)} productos con descuento en electrónica, hogar, juguetes, coche, belleza y más. Pide por WhatsApp.</p>
<p>${link(buildUrl(makeRoute({ view: "top" })), "Productos Top")} · ${link(buildUrl(makeRoute({ view: "new" })), "Novedades")} · ${link(buildUrl(makeRoute({ view: "all" })), "Todo el catálogo")}</p>
<h2>Productos Top de marcas conocidas</h2>
<ul>${top.map(productItem).join("")}</ul>
<h2>Novedades</h2>
<ul>${latest.slice(0, 12).map(productItem).join("")}</ul>
${categoriesNav}
</main>`;
  }

  let title = null;
  let intro = "";
  if (category) {
    title = category;
    intro = `${category}: productos nuevos y precintados, más baratos que en Amazon.`;
  } else if (route.view === "top" || route.view === "all" || route.view === "new") {
    title = VIEWS[route.view].label;
    intro = `${VIEWS[route.view].description}.`;
  }
  if (!title || route.q) return "";

  const { items } = selectListing({
    products: catalog.products,
    view: route.view ?? "all",
    category,
  });
  return `<main class="pre">
<p>${link("/", STORE_NAME)}</p>
<h1>${escapeHtml(title)}</h1>
${intro ? `<p>${escapeHtml(intro)}</p>` : ""}
<ul>${items.slice(0, 48).map(productItem).join("")}</ul>
${categoriesNav}
</main>`;
}

export async function GET(request) {
  const url = new URL(request.url);
  // vercel.json pasa la ruta original en ?path=… (sin la barra inicial).
  const pathname = `/${url.searchParams.get("path") ?? url.pathname.replace(/^\/+/, "")}`;
  url.searchParams.delete("path");
  const route = parseLocation(pathname, url.search);

  let html;
  try {
    html = await loadTemplate(request);
  } catch (error) {
    // Plan B: la portada siempre existe como archivo estático y la app
    // entiende los enlaces antiguos con parámetros.
    console.error("No se pudo leer index.html", error);
    // La portada se pide como /index.html para no volver a pasar por aquí.
    const fallback = route.product
      ? `/index.html?shared=${encodeURIComponent(route.product)}`
      : pathname === "/"
        ? `/index.html${url.search}`
        : "/index.html";
    return Response.redirect(new URL(fallback, request.url), 307);
  }

  const origin = getOrigin(request);
  let meta;
  let body = "";
  try {
    const catalog = await loadCatalog();
    const product = route.product ? findProduct(catalog.products, route.product) : null;
    const category =
      route.cat && !route.q ? findCategory(catalog.categories, route.cat) : null;
    meta = getPageMeta({
      route,
      product,
      category,
      origin,
      storeName: STORE_NAME,
      maxDiscount: catalog.stats.maxDiscount,
      productMissing: Boolean(route.product) && !product,
    });
    body = renderBody({ route, product, category, catalog });
  } catch (error) {
    // Sin datos de la hoja se sirve la página con metadatos genéricos.
    console.error("No se pudo cargar el catálogo", error);
    meta = getPageMeta({ route, origin, storeName: STORE_NAME });
    meta = { ...meta, status: 200 };
  }

  const page = html
    .replace(
      /<!--seo-->[\s\S]*?<!--\/seo-->/,
      `<!--seo-->\n    ${renderHeadTags(meta, STORE_NAME)}\n    <!--/seo-->`,
    )
    .replace(
      '<div id="root"></div>',
      `<div id="root">${body ? PRERENDER_STYLE + body : ""}</div>`,
    );

  return new Response(page, {
    status: meta.status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": meta.status === 200 ? CDN_CACHE : "public, max-age=0, s-maxage=60",
    },
  });
}

export { GET as HEAD };
