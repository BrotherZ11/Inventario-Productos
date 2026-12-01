import { normalizeText, parseDate, parsePrice } from "../lib/format";

/** Correspondencia entre los campos del producto y las columnas de la hoja. */
export const SHEET_COLUMNS = {
  id: "ASIN",
  title: "Name",
  category: "Categoria",
  price: "Precio Venta",
  originalPrice: "Consideration Amount",
  image: "Foto",
  available: "Disponible",
  date: "Order Date",
};

export const UNCATEGORIZED = "Sin categoría";

/** Una fila está disponible si la columna "Disponible" vale "Sí" (o es una casilla marcada). */
export function isAvailable(value) {
  return value === true || normalizeText(value) === "si";
}

/**
 * @typedef {object} Product
 * @property {string} id
 * @property {string} title
 * @property {string} category
 * @property {number|null} price
 * @property {number|null} originalPrice
 * @property {string} image
 * @property {Date|null} date
 * @property {string} searchText  Título normalizado, precalculado para buscar.
 */

/** @returns {Product} */
export function rowToProduct(row, index = 0) {
  const get = (field) => row[SHEET_COLUMNS[field]] ?? "";
  const text = (field) => String(get(field)).trim();
  // Un precio 0 (o negativo) significa "sin precio": se muestra "Consultar precio".
  const amount = (field) => {
    const n = parsePrice(get(field));
    return n !== null && n > 0 ? n : null;
  };

  const title = text("title") || "Producto";

  return {
    id: text("id") || `row-${index}`,
    title,
    category: text("category") || UNCATEGORIZED,
    price: amount("price"),
    originalPrice: amount("originalPrice"),
    image: text("image"),
    date: parseDate(get("date")),
    searchText: normalizeText(title),
  };
}

/**
 * Unifica categorías escritas de distintas formas ("Decoración" / "decoracion")
 * usando la variante más frecuente.
 */
function unifyCategories(products) {
  const variants = new Map(); // clave normalizada → Map(variante → nº de usos)
  for (const { category } of products) {
    const key = normalizeText(category);
    const counts = variants.get(key) ?? new Map();
    counts.set(category, (counts.get(category) ?? 0) + 1);
    variants.set(key, counts);
  }

  const canonical = new Map();
  for (const [key, counts] of variants) {
    const [best] = [...counts].reduce((a, b) => (b[1] > a[1] ? b : a));
    canonical.set(key, best);
  }

  return products.map((p) => {
    const category = canonical.get(normalizeText(p.category));
    return category === p.category ? p : { ...p, category };
  });
}

/**
 * Garantiza ids únicos: si un ASIN se repite, las siguientes apariciones
 * reciben un sufijo ("B0XXXX~2"). La primera conserva el ASIN, de modo que
 * los favoritos y enlaces compartidos existentes siguen funcionando.
 */
function ensureUniqueIds(products) {
  const seen = new Map();
  return products.map((p) => {
    const n = (seen.get(p.id) ?? 0) + 1;
    seen.set(p.id, n);
    return n === 1 ? p : { ...p, id: `${p.id}~${n}` };
  });
}

/** Convierte las filas de la hoja en productos, descartando los no disponibles. */
export function rowsToProducts(rows) {
  const products = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => isAvailable(row[SHEET_COLUMNS.available]))
    .map(({ row, index }) => rowToProduct(row, index));

  return ensureUniqueIds(unifyCategories(products));
}
