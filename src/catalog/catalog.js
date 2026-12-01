// Reglas del catálogo: categorías, búsqueda, orden y paginación.
// Son funciones puras para poder probarlas sin React.
import { normalizeText } from "../lib/format";

export const CATEGORY_NEW = "Novedades🔥";
export const CATEGORY_ALL = "Todos";

export const SORT_OPTIONS = [
  { value: "", label: "Relevancia" },
  { value: "newest", label: "Más recientes" },
  { value: "oldest", label: "Más antiguos" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
];

const collator = new Intl.Collator("es", { sensitivity: "base", numeric: true });

/** "Novedades" y "Todos" primero; después las categorías presentes, ordenadas. */
export function getCategories(products) {
  const unique = [...new Set(products.map((p) => p.category))];
  return [CATEGORY_NEW, CATEGORY_ALL, ...unique.sort(collator.compare)];
}

const time = (p) => p.date?.getTime() ?? null;

/** Los `count` productos con fecha más reciente. */
export function getLatest(products, count) {
  return products
    .filter((p) => time(p) !== null)
    .sort((a, b) => time(b) - time(a))
    .slice(0, count);
}

export function searchProducts(products, query) {
  const q = normalizeText(query);
  if (!q) return products;
  return products.filter((p) => (p.searchText ?? normalizeText(p.title)).includes(q));
}

// Comparador que deja siempre al final los valores nulos.
function compareNullable(a, b, direction) {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return direction * (a - b);
}

export function sortProducts(products, sort) {
  const by = {
    newest: (a, b) => compareNullable(time(a), time(b), -1),
    oldest: (a, b) => compareNullable(time(a), time(b), 1),
    "price-asc": (a, b) => compareNullable(a.price, b.price, 1),
    "price-desc": (a, b) => compareNullable(a.price, b.price, -1),
  }[sort];
  return by ? [...products].sort(by) : products;
}

/**
 * Calcula la lista visible.
 * - Con búsqueda activa se busca en todo el catálogo (ignorando la categoría).
 * - "Novedades" muestra los últimos productos añadidos.
 * - El filtro de favoritos se aplica siempre.
 */
export function selectVisibleProducts({
  products,
  category,
  query = "",
  sort = "",
  favoriteIds = null,
  latestCount = 20,
}) {
  let list;
  if (normalizeText(query)) list = searchProducts(products, query);
  else if (category === CATEGORY_NEW) list = getLatest(products, latestCount);
  else if (category === CATEGORY_ALL) list = products;
  else list = products.filter((p) => p.category === category);

  if (favoriteIds) list = list.filter((p) => favoriteIds.has(p.id));

  return sortProducts(list, sort);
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
