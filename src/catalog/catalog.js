// Reglas del catálogo: vistas, categorías, filtros, orden y paginación.
// Son funciones puras para poder probarlas sin React.
import { normalizeText, slugify } from "../lib/format.js";
import { UNCATEGORIZED } from "./productMapper.js";
import { getTopProducts } from "./ranking.js";
import { searchCatalog } from "./search.js";

/** Vistas de la tienda (además de la portada, las categorías y la búsqueda). */
export const VIEWS = {
  top: {
    label: "Productos Top",
    description: "Marcas conocidas y productos muy buscados, con descuento",
  },
  new: { label: "Novedades", description: "Lo último que ha llegado a la tienda" },
  all: { label: "Todo el catálogo", description: "Todos los productos disponibles" },
  favorites: { label: "Mis favoritos", description: "Los productos que has guardado" },
};

export const TOP_LIST_SIZE = 48;
export const NEW_LIST_SIZE = 48;

export const SORT_OPTIONS = [
  { value: "", label: "Recomendados" },
  { value: "discount", label: "Mayor descuento" },
  { value: "price-asc", label: "Precio: más bajo" },
  { value: "price-desc", label: "Precio: más alto" },
  { value: "newest", label: "Más recientes" },
];

export const PRICE_BANDS = [
  { value: "0-20", label: "Hasta 20 €", min: 0, max: 20 },
  { value: "20-50", label: "20 € – 50 €", min: 20, max: 50 },
  { value: "50-100", label: "50 € – 100 €", min: 50, max: 100 },
  { value: "100-", label: "Más de 100 €", min: 100, max: Infinity },
];

const collator = new Intl.Collator("es", { sensitivity: "base", numeric: true });

/** Categorías con su número de productos, por orden alfabético ("Otros" al final). */
export function getCategories(products) {
  const counts = new Map();
  for (const p of products) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => {
      if (a.name === UNCATEGORIZED) return 1;
      if (b.name === UNCATEGORIZED) return -1;
      return collator.compare(a.name, b.name);
    });
}

/**
 * Busca una categoría por nombre o por su slug de URL, sin importar tildes
 * ni mayúsculas ("Hogar/Cocina", "hogar-cocina", "hogar/cocina").
 */
export function findCategory(categories, name) {
  if (!name) return null;
  const key = slugify(name);
  return categories.find((c) => slugify(c.name) === key)?.name ?? null;
}

const time = (p) => p.date?.getTime() ?? null;

/** Los `count` productos con fecha más reciente. */
export function getLatest(products, count) {
  return products
    .filter((p) => time(p) !== null)
    .sort((a, b) => time(b) - time(a))
    .slice(0, count);
}

/** Orden "Recomendados": más atractivos primero; sin foto o sin precio, al final. */
export function sortByAppeal(products) {
  return [...products].sort((a, b) => (b.appeal ?? 0) - (a.appeal ?? 0));
}

// Comparador que deja siempre al final los valores nulos.
function compareNullable(a, b, direction) {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return direction * (a - b);
}

/** Aplica un orden explícito; con "" respeta el orden recibido. */
export function sortProducts(products, sort) {
  const by = {
    discount: (a, b) => compareNullable(a.discount ?? null, b.discount ?? null, -1),
    newest: (a, b) => compareNullable(time(a), time(b), -1),
    "price-asc": (a, b) => compareNullable(a.price, b.price, 1),
    "price-desc": (a, b) => compareNullable(a.price, b.price, -1),
  }[sort];
  return by ? [...products].sort(by) : products;
}

export function getPriceBand(value) {
  return PRICE_BANDS.find((b) => b.value === value) ?? null;
}

/** Filtra por franja de precio (los productos sin precio quedan fuera). */
export function filterByPrice(products, bandValue) {
  const band = getPriceBand(bandValue);
  if (!band) return products;
  return products.filter(
    (p) => p.price != null && p.price >= band.min && p.price < band.max,
  );
}

/**
 * Lista que se muestra en una vista de catálogo.
 * - Con búsqueda se busca en toda la tienda; la categoría actúa como filtro.
 * - `facets` son las categorías (con recuento) de los resultados antes de
 *   filtrar por categoría, para poder acotar una búsqueda.
 * @returns {{ items: object[], facets: {name: string, count: number}[], correctedQuery: string | null, partial: boolean }}
 */
export function selectListing({
  products,
  view = "all",
  category = null,
  query = "",
  sort = "",
  price = "",
  favoriteIds = null,
}) {
  let base;
  let correctedQuery = null;
  let partial = false;

  if (normalizeText(query)) {
    ({ results: base, correctedQuery, partial } = searchCatalog(products, query));
  } else if (category) {
    base = sortByAppeal(products.filter((p) => p.category === category));
  } else if (view === "top") {
    base = getTopProducts(products, TOP_LIST_SIZE, { perCategory: 6, perBrand: 2 });
  } else if (view === "new") {
    base = getLatest(products, NEW_LIST_SIZE);
  } else if (view === "favorites") {
    base = sortByAppeal(products.filter((p) => favoriteIds?.has(p.id)));
  } else {
    base = sortByAppeal(products);
  }

  const priced = filterByPrice(base, price);
  // En una búsqueda, las categorías con más resultados primero.
  const facets = query ? getCategories(priced).sort((a, b) => b.count - a.count) : [];
  const filtered =
    query && category ? priced.filter((p) => p.category === category) : priced;

  return { items: sortProducts(filtered, sort), facets, correctedQuery, partial };
}

/** Productos parecidos: misma categoría y palabras del título en común. */
export function getRelatedProducts(products, product, count = 8) {
  const words = new Set(product.tokens?.title.filter((w) => w.length > 2) ?? []);
  const scored = [];
  for (const p of products) {
    if (p.id === product.id || !p.image) continue;
    let score = p.category === product.category ? 3 : 0;
    for (const w of p.tokens?.title ?? []) if (words.has(w)) score += 1;
    if (score >= 4) scored.push({ p, score: score + (p.appeal ?? 0) / 100 });
  }
  scored.sort((a, b) => b.score - a.score);

  const result = [];
  const titles = new Set([normalizeText(product.shortTitle)]);
  for (const { p } of scored) {
    const key = normalizeText(p.shortTitle);
    if (titles.has(key)) continue;
    titles.add(key);
    result.push(p);
    if (result.length >= count) break;
  }
  return result;
}

/** Busca un producto por id, incluidos los ids de filas agrupadas. */
export function findProduct(products, id) {
  if (!id) return null;
  return products.find((p) => p.id === id || p.aliases?.includes(id)) ?? null;
}

export function paginate(items, page, perPage) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    page: current,
    totalPages,
  };
}

/**
 * Páginas a mostrar en el paginador, con "…" para los saltos.
 * Ej.: (5, 10) → [1, "…", 4, 5, 6, "…", 10]
 */
export function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const items = [1];
  const from = Math.max(2, current - 1);
  const to = Math.min(total - 1, current + 1);
  if (from > 2) items.push("…");
  for (let p = from; p <= to; p++) items.push(p);
  if (to < total - 1) items.push("…");
  items.push(total);
  return items;
}

/** Datos para la portada: cifras de la tienda. */
export function getStoreStats(products) {
  const discounts = products.map((p) => p.discount).filter((d) => d != null);
  return {
    total: products.length,
    categories: new Set(products.map((p) => p.category)).size,
    maxDiscount: discounts.length ? Math.max(...discounts) : null,
    avgDiscount: discounts.length
      ? Math.round(discounts.reduce((a, b) => a + b, 0) / discounts.length)
      : null,
  };
}
