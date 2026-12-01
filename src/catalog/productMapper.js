import {
  getDiscountPercent,
  normalizeText,
  parseDate,
  parsePrice,
} from "../lib/format.js";
import { detectBrand } from "./brands.js";
import { assignBrands } from "./productBrand.js";
import { withAppeal } from "./ranking.js";
import { buildSearchTokens } from "./search.js";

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
  featured: "Top",
  // Opcional: corrige la marca detectada automáticamente.
  brand: "Marca",
};

export const UNCATEGORIZED = "Otros";

// Nombres bien escritos para las categorías que en la hoja llegan sin tildes.
// Los enlaces antiguos (?cat=Electronica) siguen funcionando porque las
// categorías se comparan sin tildes.
const CATEGORY_NAMES = {
  electronica: "Electrónica",
  informatica: "Informática",
  jardin: "Jardín",
  decoracion: "Decoración",
  "ninos/bebe": "Niños/Bebé",
  "sin categoria": UNCATEGORIZED,
};

/** Una fila está disponible si la columna "Disponible" vale "Sí" (o es una casilla marcada). */
export function isAvailable(value) {
  return value === true || normalizeText(value) === "si";
}

/** Una fila está vendida si la columna "Disponible" vale "V" (o "Vendido"). */
export function isSold(value) {
  const text = normalizeText(value);
  return text === "v" || text === "vendido";
}

/** Las filas que se publican en la tienda: disponibles y vendidas. */
const isListed = (row) =>
  isAvailable(row[SHEET_COLUMNS.available]) || isSold(row[SHEET_COLUMNS.available]);

/** Solo se aceptan URLs http(s): la hoja a veces trae "no hay", "CANCELADO"… */
export function sanitizeImageUrl(value) {
  const url = String(value ?? "").trim();
  return /^https?:\/\/\S+$/i.test(url) ? url : "";
}

const SHORT_TITLE_MAX = 80;
// Separadores tras los que los títulos de marketplace suelen enumerar
// características: "Reloj X, GPS, 4G - Resistente al agua (Negro)".
const TITLE_BREAKS = [
  " - ",
  " – ",
  " — ",
  " | ",
  ", ",
  "; ",
  ": ",
  " (",
  " [",
  "【",
  "（",
];

/**
 * Nombre comercial corto a partir del título completo: corta en el primer
 * separador que deje un nombre con sentido y, si sigue siendo largo, en el
 * último espacio antes del límite.
 */
export function makeShortTitle(title) {
  const clean = title.replace(/\s+/g, " ").trim();
  if (clean.length <= 48) return clean;

  let cut = clean.length;
  for (const sep of TITLE_BREAKS) {
    let from = 0;
    let i;
    while ((i = clean.indexOf(sep, from)) !== -1) {
      if (i >= 20) {
        cut = Math.min(cut, i);
        break;
      }
      from = i + sep.length;
    }
  }

  let short = clean.slice(0, cut).trim();
  if (short.length > SHORT_TITLE_MAX) {
    const space = short.lastIndexOf(" ", SHORT_TITLE_MAX);
    short = `${short.slice(0, space > 40 ? space : SHORT_TITLE_MAX)}…`;
  }
  return short.replace(/[\s,;:–—-]+$/, "");
}

/**
 * @typedef {object} Product
 * @property {string} id
 * @property {string} title       Título completo de la hoja.
 * @property {string} shortTitle  Nombre comercial corto para tarjetas.
 * @property {string} category
 * @property {number|null} price
 * @property {number|null} originalPrice
 * @property {number|null} discount  Porcentaje de descuento (entero).
 * @property {string} image
 * @property {Date|null} date
 * @property {boolean} featured   Marcado como "Top" en la hoja.
 * @property {boolean} sold       Vendido ("V" en la columna Disponible).
 * @property {number} stock       Unidades (filas idénticas agrupadas).
 * @property {string[]} aliases   Ids de las filas agrupadas en esta.
 * @property {{title: string[], category: string[]}} tokens  Índice de búsqueda.
 * @property {{name: string, tier: 1|2}|null} brand  Marca conocida (ver brands.js).
 * @property {string|null} brandName  Marca del producto para mostrar y filtrar.
 * @property {string|null} brandSlug  Marca en formato URL («ugreen»).
 * @property {number} [appeal]    Atractivo comercial (ver ranking.js).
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

  const title = text("title").replace(/\s+/g, " ") || "Producto";
  const category = text("category") || UNCATEGORIZED;
  const price = amount("price");
  const originalPrice = amount("originalPrice");

  return {
    id: text("id") || `row-${index}`,
    title,
    shortTitle: makeShortTitle(title),
    category,
    price,
    originalPrice,
    discount: getDiscountPercent(price, originalPrice),
    image: sanitizeImageUrl(get("image")),
    date: parseDate(get("date")),
    featured: isAvailable(get("featured")),
    sold: isSold(get("available")),
    brand: detectBrand(title),
    manualBrand: text("brand"),
    stock: 1,
    aliases: [],
    tokens: buildSearchTokens(title, category),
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
    canonical.set(key, CATEGORY_NAMES[key] ?? best);
  }

  return products.map((p) => {
    const category = canonical.get(normalizeText(p.category));
    return category === p.category
      ? p
      : { ...p, category, tokens: buildSearchTokens(p.title, category) };
  });
}

/**
 * Agrupa filas que son el mismo artículo (mismo título, precio y foto): en la
 * tienda se muestran una sola vez con el número de unidades. Los ids de las
 * filas agrupadas se guardan en `aliases` para que sus enlaces y favoritos
 * sigan funcionando. Las unidades vendidas de un artículo que aún tiene
 * unidades disponibles no se cuentan; si se han vendido todas, se muestra
 * una sola vez como vendido. Requiere los disponibles antes que los vendidos.
 */
function mergeDuplicates(products) {
  const byKey = new Map();
  const result = [];
  for (const p of products) {
    const key = `${normalizeText(p.title)}|${p.price}|${p.image}`;
    const existing = byKey.get(key);
    if (existing) {
      if (!p.sold) existing.stock += 1;
      existing.aliases.push(p.id);
      if (!p.sold) existing.featured ||= p.featured;
      continue;
    }
    const copy = { ...p, aliases: [...p.aliases] };
    byKey.set(key, copy);
    result.push(copy);
  }
  return result;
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

/**
 * Convierte las filas de la hoja en productos: los disponibles y, detrás, los
 * vendidos. El resto de filas se descartan. Los disponibles van primero para
 * que conserven el ASIN como id si una unidad vendida lo comparte.
 */
export function rowsToProducts(rows) {
  const listed = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => isListed(row))
    .map(({ row, index }) => rowToProduct(row, index));
  const products = [...listed.filter((p) => !p.sold), ...listed.filter((p) => p.sold)];

  return assignBrands(
    withAppeal(mergeDuplicates(ensureUniqueIds(unifyCategories(products)))),
  );
}

// Campos que la web necesita. El resto de columnas de la hoja (número de
// pedido, fecha de envío, notas…) nunca sale del servidor.
const PUBLIC_FIELDS = [
  "id",
  "title",
  "category",
  "price",
  "originalPrice",
  "image",
  "date",
  "featured",
  "brand",
  "available",
];

/**
 * Catálogo público a partir de las filas de la hoja: solo los productos
 * disponibles o vendidos y solo los campos de PUBLIC_FIELDS, en formato
 * compacto (`fields` + una lista de valores por fila). Lo sirve /api/catalog.
 * La columna Disponible se envía como "V" en los vendidos (y solo si hay).
 * @returns {{ fields: string[], rows: unknown[][] }}
 */
export function toPublicCatalog(rows) {
  const listed = rows.filter(isListed);
  const value = (row, field) =>
    field === "available"
      ? isSold(row[SHEET_COLUMNS.available])
        ? "V"
        : ""
      : (row[SHEET_COLUMNS[field]] ?? "");
  // Las columnas opcionales (Top, Marca, vendidos) solo se envían si existen.
  const fields = PUBLIC_FIELDS.filter((field) =>
    listed.some((row) => value(row, field) !== ""),
  );
  return {
    fields,
    rows: listed.map((row) => fields.map((field) => value(row, field))),
  };
}

/** Filas con las columnas de la hoja a partir del catálogo público. */
export function fromPublicCatalog({ fields, rows }) {
  return rows.map((values) => {
    const row = {};
    fields.forEach((field, i) => {
      if (SHEET_COLUMNS[field]) row[SHEET_COLUMNS[field]] = values[i];
    });
    if (!isSold(row[SHEET_COLUMNS.available])) row[SHEET_COLUMNS.available] = true;
    return row;
  });
}
