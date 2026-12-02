// Metadatos SEO de cada página (título, descripción, URL canónica, imagen,
// indexación y datos estructurados schema.org).
//
// Se usa en dos sitios con el mismo resultado:
// - En el servidor (api/page.js), para que Google, WhatsApp, Facebook… vean
//   el título, la foto y el precio sin ejecutar JavaScript.
// - En el navegador (useDocumentMeta), al navegar dentro de la tienda.
import { formatPrice, normalizeText, slugify } from "../lib/format.js";
import {
  LEGAL_PAGES,
  PROMO_PATH,
  VIEW_PATHS,
  buildUrl,
  makeRoute,
  productPath,
} from "../lib/route.js";

const MAX_DESCRIPTION = 158;
const MAX_TITLE = 70;

/** Derecho de desistimiento de 14 días (ver las condiciones de venta). */
const RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "ES",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 14,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
};

function truncate(text, max = MAX_DESCRIPTION) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.lastIndexOf(" ", max - 1);
  return `${clean.slice(0, cut > max / 2 ? cut : max - 1)}…`;
}

const VIEW_META = {
  top: {
    title: "Productos Top de marcas conocidas",
    description:
      "Los productos más buscados de marcas conocidas, nuevos y precintados, más baratos que en Amazon.",
  },
  new: {
    title: "Novedades",
    description:
      "Lo último que ha llegado a la tienda: productos nuevos y precintados, más baratos que en Amazon.",
  },
  all: {
    title: "Todo el catálogo",
    description:
      "Todos los productos disponibles con descuento: electrónica, hogar, juguetes, coche, belleza y más.",
  },
  favorites: { title: "Mis favoritos", description: "Los productos que has guardado." },
};

/** Datos estructurados de la tienda (portada). */
function storeJsonLd({ origin, storeName, logo }) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      name: storeName,
      url: `${origin}/`,
      logo,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      name: storeName,
      url: `${origin}/`,
      inLanguage: "es-ES",
      publisher: { "@id": `${origin}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${origin}/buscar?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

function breadcrumbs(origin, items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${origin}${path}`,
    })),
  };
}

function productJsonLd(product, { origin, storeName }) {
  const url = `${origin}${productPath(product)}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.shortTitle,
    description: product.title,
    sku: product.id,
    category: product.category,
    url,
  };
  if (product.image) data.image = [product.image];
  const brand = product.brandName ?? product.brand?.name;
  if (brand) data.brand = { "@type": "Brand", name: brand };
  if (product.price != null) {
    data.offers = {
      "@type": "Offer",
      url,
      price: product.price.toFixed(2),
      priceCurrency: "EUR",
      availability: product.sold
        ? "https://schema.org/SoldOut"
        : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: storeName },
      hasMerchantReturnPolicy: RETURN_POLICY,
    };
  }
  return data;
}

/**
 * @param {object} args
 * @param {import("../lib/route.js").Route} args.route
 * @param {object|null} [args.product]       Producto abierto (si existe).
 * @param {string|null} [args.category]      Nombre real de la categoría.
 * @param {string} args.origin               https://dominio (sin barra final).
 * @param {string} args.storeName
 * @param {number|null} [args.maxDiscount]
 * @param {boolean} [args.productMissing]    Se pidió un producto que no existe.
 * @returns {{ title: string, description: string, canonical: string, image: string,
 *   type: string, robots: string, status: number, jsonLd: object[] }}
 */
export function getPageMeta({
  route,
  product = null,
  category = null,
  origin,
  storeName,
  maxDiscount = null,
  productMissing = false,
}) {
  const logo = `${origin}/logo-productos.svg`;
  const discountText = maxDiscount ? ` hasta -${maxDiscount} %` : "";
  const base = {
    title: `${storeName} · Ofertas${discountText} en todo el catálogo`,
    description: `Productos de marca nuevos y precintados,${discountText} más baratos que en Amazon: electrónica, hogar, juguetes, coche, belleza y más. Pago con Bizum y entrega en mano.`,
    canonical: `${origin}/`,
    image: `${origin}/og-image.png`,
    type: "website",
    robots: "index, follow, max-image-preview:large",
    status: 200,
    jsonLd: storeJsonLd({ origin, storeName, logo }),
  };

  if (product) {
    const price = formatPrice(product.price);
    const original = formatPrice(product.originalPrice);
    const saving =
      product.discount != null ? ` en lugar de ${original} (-${product.discount} %)` : "";
    // La marca solo se añade si el título no empieza ya por ella.
    const brandName = product.brandName ?? product.brand?.name;
    const brand =
      brandName && !normalizeText(product.title).startsWith(normalizeText(brandName))
        ? `${brandName}. `
        : "";
    // El nombre se recorta para que el precio y la tienda quepan siempre.
    const suffix =
      `${product.sold ? " (vendido)" : price ? ` por ${price}` : ""} | ${storeName}`.replace(
        /\s+/g,
        " ",
      );
    const name = truncate(product.shortTitle, Math.max(30, MAX_TITLE - suffix.length));
    return {
      ...base,
      title: `${name}${suffix}`,
      description: truncate(
        `${product.sold ? "Vendido. " : price ? `${price}${saving}. ` : ""}${brand}${product.title}`,
      ),
      canonical: `${origin}${productPath(product)}`,
      image: product.image || base.image,
      type: "product",
      jsonLd: [
        productJsonLd(product, { origin, storeName }),
        breadcrumbs(origin, [
          ["Inicio", "/"],
          [product.category, buildUrl(makeRoute({ cat: product.category }))],
          [product.shortTitle, productPath(product)],
        ]),
      ],
    };
  }

  if (productMissing) {
    return {
      ...base,
      title: `Producto no disponible | ${storeName}`,
      description:
        "Este producto ya no está disponible. Descubre otras ofertas en la tienda.",
      robots: "noindex, follow",
      status: 404,
    };
  }

  if (route.notFound) {
    return {
      ...base,
      title: `Página no encontrada | ${storeName}`,
      robots: "noindex, follow",
      status: 404,
    };
  }

  if (route.promo) {
    return {
      ...base,
      title: `Publicaciones del día | ${storeName}`,
      canonical: `${origin}/${PROMO_PATH}`,
      robots: "noindex, nofollow",
      jsonLd: [],
    };
  }

  if (route.legal) {
    const title = LEGAL_PAGES[route.legal];
    return {
      ...base,
      title: `${title} | ${storeName}`,
      description: `${title} de ${storeName}.`,
      canonical: `${origin}/${route.legal}`,
      jsonLd: [],
    };
  }

  // Los listados filtrados u ordenados apuntan a la versión sin filtros.
  const filtered = Boolean(route.sort || route.price || route.brands?.length);
  const pageSuffix = route.page > 1 ? ` (página ${route.page})` : "";

  if (route.q) {
    return {
      ...base,
      title: `Resultados para «${route.q}» | ${storeName}`,
      description: `Ofertas de ${route.q} en ${storeName}.`,
      canonical: `${origin}/buscar?q=${encodeURIComponent(route.q)}`,
      robots: "noindex, follow",
      jsonLd: [],
    };
  }

  if (category) {
    const path = buildUrl(makeRoute({ cat: category }));
    return {
      ...base,
      title: `${category}: ofertas${discountText}${pageSuffix} | ${storeName}`,
      description: truncate(
        `${category}: productos nuevos y precintados${discountText} más baratos que en Amazon. Marcas conocidas, pago con Bizum y entrega en mano o envío.`,
      ),
      canonical: `${origin}${path}${route.page > 1 && !filtered ? `?page=${route.page}` : ""}`,
      jsonLd: [
        breadcrumbs(origin, [
          ["Inicio", "/"],
          [category, path],
        ]),
      ],
    };
  }

  if (route.cat) {
    // Categoría que no existe.
    return {
      ...base,
      title: `Categoría no encontrada | ${storeName}`,
      robots: "noindex, follow",
      status: 404,
      canonical: `${origin}/categoria/${slugify(route.cat)}`,
    };
  }

  if (route.view && VIEW_META[route.view]) {
    const meta = VIEW_META[route.view];
    const path = `/${VIEW_PATHS[route.view]}`;
    return {
      ...base,
      title: `${meta.title}${pageSuffix} | ${storeName}`,
      description: meta.description,
      canonical: `${origin}${path}${route.page > 1 && !filtered ? `?page=${route.page}` : ""}`,
      robots: route.view === "favorites" ? "noindex, follow" : base.robots,
      jsonLd: [
        breadcrumbs(origin, [
          ["Inicio", "/"],
          [meta.title, path],
        ]),
      ],
    };
  }

  return base;
}

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** JSON seguro para incrustar en <script> (evita cerrar la etiqueta). */
export const jsonForScript = (data) =>
  JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");

/** Etiquetas <head> de unos metadatos (para el servidor). */
export function renderHeadTags(meta, storeName) {
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(storeName)}" />`,
    `<meta property="og:locale" content="es_ES" />`,
    `<meta property="og:type" content="${escapeHtml(meta.type)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
  ];
  if (meta.jsonLd.length) {
    tags.push(
      `<script type="application/ld+json" id="ld-json">${jsonForScript(meta.jsonLd)}</script>`,
    );
  }
  return tags.join("\n    ");
}

export { escapeHtml };
