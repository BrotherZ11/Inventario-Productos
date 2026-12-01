// Atractivo comercial de cada producto y selección de "Productos Top".
//
// No hay datos de ventas, así que se estima qué se vende con más facilidad a
// partir de lo que sí sabemos de cada producto. Cada factor suma puntos:
//
// - Ficha completa: sin foto o sin precio un producto casi no se vende.
// - Precio de compra por impulso: entre ~8 € y ~60 € se decide rápido;
//   por encima, la decisión es más lenta.
// - Ahorro: porcentaje de descuento y euros ahorrados.
// - Marca conocida (ver brands.js): es lo que más pesa. Un producto de una
//   marca que todo el mundo conoce se vende solo; además, la lista de
//   Productos Top pone siempre primero las marcas de nivel 1.
// - Tipo de producto con mucha demanda general (auriculares, cargadores,
//   smartwatch, freidoras…).
// - Categoría con demanda amplia (electrónica, hogar, belleza…).
// - Título en español: los títulos en alemán o francés generan desconfianza.
// - Novedad y unidades disponibles.
//
// Además, en la hoja se puede marcar una columna "Top" con "Sí" para forzar
// que un producto aparezca entre los destacados.
import { normalizeText } from "../lib/format.js";
import { detectBrand, isHighDemand } from "./brands.js";

const CATEGORY_DEMAND = {
  electronica: 10,
  informatica: 9,
  "hogar/cocina": 9,
  "belleza/joyas": 8,
  juguetes: 8,
  "ninos/bebe": 7,
  deportes: 7,
  mascotas: 7,
  "moda/accesorios": 6,
  salud: 6,
  coche: 6,
  seguridad: 6,
  luces: 5,
  herramientas: 5,
  jardin: 5,
  decoracion: 4,
  piscina: 4,
};

// Palabras muy frecuentes en alemán / francés / inglés que no aparecen en español.
const FOREIGN_PATTERN =
  /\b(fur|mit|und|der|die|das|avec|pour|les|voiture|enfants|the|with|for|and)\b/;

export function looksForeign(title) {
  return FOREIGN_PATTERN.test(normalizeText(title));
}

// Curva de "precio de impulso": máximo entre 12 y 45 €, decae fuera.
function priceScore(price) {
  if (price == null) return 0;
  if (price < 4) return 2;
  if (price < 8) return 6;
  if (price < 12) return 10;
  if (price <= 45) return 14;
  if (price <= 70) return 10;
  if (price <= 120) return 6;
  if (price <= 250) return 3;
  return 1;
}

/**
 * Puntuación de 0 a ~75 que estima lo fácil que es vender un producto.
 * `newestTime` es la fecha del producto más reciente (para medir la novedad).
 */
export function computeAppeal(product, newestTime = Date.now()) {
  const { image, price, originalPrice, title, category, date, stock = 1 } = product;
  let score = 0;

  if (image) score += 8;
  if (price != null) score += 6;
  score += priceScore(price);

  if (price != null && originalPrice != null && originalPrice > price) {
    const pct = 1 - price / originalPrice;
    score += Math.min(10, pct * 25); // 25 % → 6,25; 40 % → 10
    score += Math.min(4, (originalPrice - price) / 10); // 1 punto cada 10 € ahorrados
  }

  const brand = product.brand !== undefined ? product.brand : detectBrand(title);
  if (brand) score += brand.mega ? 22 : brand.tier === 1 ? 16 : 6;
  if (isHighDemand(title)) score += 4;
  if (looksForeign(title)) score -= 8;

  score += (CATEGORY_DEMAND[normalizeText(category)] ?? 3) / 2;

  if (date) {
    const ageDays = (newestTime - date.getTime()) / 86_400_000;
    score += ageDays < 30 ? 3 : ageDays < 90 ? 1.5 : 0;
  }

  if (stock > 1) score += 1;

  return Math.round(score * 10) / 10;
}

/** Añade `appeal` a cada producto. */
export function withAppeal(products) {
  const newestTime = Math.max(0, ...products.map((p) => p.date?.getTime() ?? 0));
  return products.map((p) => ({ ...p, appeal: computeAppeal(p, newestTime) }));
}

// Orden de prioridad en Top: marca muy famosa → nivel 1 → nivel 2 → resto.
const brandRank = (p) => (!p.brand ? 0 : p.brand.mega ? 3 : p.brand.tier === 1 ? 2 : 1);

/**
 * Selección de Productos Top:
 * 1. Los marcados a mano en la hoja (columna "Top").
 * 2. Productos de marcas conocidas por todo el mundo (nivel 1).
 * 3. Marcas conocidas en su sector (nivel 2).
 * 4. El resto, por atractivo comercial.
 * Con variedad: máximo `perCategory` por categoría, `perBrand` productos de
 * la misma marca por categoría (o en toda la lista con `brandAcrossCategories`)
 * y sin repetir el mismo artículo en distintos colores.
 */
export function getTopProducts(
  products,
  count,
  { perCategory = 4, perBrand = 1, brandAcrossCategories = false } = {},
) {
  const eligible = products.filter((p) => !p.sold && p.image && p.price != null);
  const sorted = [...eligible].sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      brandRank(b) - brandRank(a) ||
      b.appeal - a.appeal,
  );

  const picked = [];
  const perCat = new Map();
  const perBrandCount = new Map();
  const seenTitles = new Set();
  for (const p of sorted) {
    if (picked.length >= count) break;
    // Las variantes de color comparten las primeras palabras del título.
    const titleKey = normalizeText(p.shortTitle ?? p.title)
      .split(/\s+/)
      .slice(0, 6)
      .join(" ");
    // Marca conocida, la detectada en el título (productBrand.js) o, si no
    // hay, la primera palabra del título.
    const brandName =
      p.brand?.name ?? p.brandName ?? normalizeText(p.title).split(" ")[0];
    const brandKey = brandAcrossCategories ? brandName : `${p.category}|${brandName}`;
    const n = perCat.get(p.category) ?? 0;
    const b = perBrandCount.get(brandKey) ?? 0;
    if (!p.featured && (seenTitles.has(titleKey) || b >= perBrand || n >= perCategory)) {
      continue;
    }
    picked.push(p);
    perCat.set(p.category, n + 1);
    perBrandCount.set(brandKey, b + 1);
    seenTitles.add(titleKey);
  }
  return interleaveCategories(picked);
}

/**
 * Reordena intercalando categorías: primero el mejor de cada una, luego el
 * segundo de cada una… Así la lista no empieza con seis cargadores seguidos.
 * Los marcados a mano en la hoja se mantienen delante.
 */
function interleaveCategories(products) {
  const rankInCategory = new Map();
  const brandOccurrence = new Map();
  const counters = new Map();
  for (const p of products) {
    const n = counters.get(p.category) ?? 0;
    rankInCategory.set(p, n);
    counters.set(p.category, n + 1);
    // La segunda vez que sale una marca va detrás de las demás marcas.
    const brandKey = p.brand?.name ?? p.brandName ?? `-${p.id}`;
    const seen = counters.get(brandKey) ?? 0;
    brandOccurrence.set(p, seen);
    counters.set(brandKey, seen + 1);
  }
  return products
    .map((p, index) => ({ p, index }))
    .sort(
      (a, b) =>
        Number(b.p.featured) - Number(a.p.featured) ||
        brandOccurrence.get(a.p) - brandOccurrence.get(b.p) ||
        brandRank(b.p) - brandRank(a.p) ||
        rankInCategory.get(a.p) - rankInCategory.get(b.p) ||
        a.index - b.index,
    )
    .map(({ p }) => p);
}
