// Atractivo comercial de cada producto y selección de "Productos Top".
//
// No hay datos de ventas, así que se estima qué se vende con más facilidad a
// partir de lo que sí sabemos de cada producto. Cada factor suma puntos:
//
// - Ficha completa: sin foto o sin precio un producto casi no se vende.
// - Precio de compra por impulso: entre ~8 € y ~60 € se decide rápido;
//   por encima, la decisión es más lenta.
// - Ahorro: porcentaje de descuento y euros ahorrados.
// - Marca reconocible: da confianza al comprador.
// - Categoría con demanda amplia (electrónica, hogar, belleza…).
// - Título en español: los títulos en alemán o francés generan desconfianza.
// - Novedad y unidades disponibles.
//
// Además, en la hoja se puede marcar una columna "Top" con "Sí" para forzar
// que un producto aparezca entre los destacados.
import { normalizeText } from "../lib/format";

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

// Marcas conocidas por el comprador medio en España.
const KNOWN_BRANDS = [
  "amazfit",
  "anker",
  "apple",
  "babyliss",
  "black+decker",
  "bosch",
  "bose",
  "braun",
  "canon",
  "cecotec",
  "cosori",
  "dji",
  "dreame",
  "dyson",
  "ecovacs",
  "eufy",
  "garmin",
  "gopro",
  "hasbro",
  "huawei",
  "intex",
  "jbl",
  "karcher",
  "lego",
  "lenovo",
  "logitech",
  "makita",
  "mattel",
  "moulinex",
  "nikon",
  "nintendo",
  "oral-b",
  "philips",
  "playmobil",
  "remington",
  "roborock",
  "rowenta",
  "samsung",
  "sony",
  "soundcore",
  "taurus",
  "tefal",
  "tp-link",
  "ugreen",
  "xiaomi",
  "xplora",
];

const BRAND_PATTERN = new RegExp(
  `(^|[^a-z0-9])(${KNOWN_BRANDS.map((b) => b.replace(/[+]/g, "\\+")).join("|")})($|[^a-z0-9])`,
);

// Palabras muy frecuentes en alemán / francés / inglés que no aparecen en español.
const FOREIGN_PATTERN =
  /\b(fur|mit|und|der|die|das|avec|pour|les|voiture|enfants|the|with|for|and)\b/;

export function hasKnownBrand(title) {
  return BRAND_PATTERN.test(normalizeText(title));
}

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
 * Puntuación de 0 a ~60 que estima lo fácil que es vender un producto.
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

  if (hasKnownBrand(title)) score += 6;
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

/**
 * Selección de Productos Top: primero los marcados a mano en la hoja y después
 * los de mayor atractivo, con variedad (máximo `perCategory` por categoría y
 * sin repetir el mismo artículo en distintos colores).
 */
export function getTopProducts(products, count, { perCategory = 4 } = {}) {
  const eligible = products.filter((p) => p.image && p.price != null);
  const sorted = [...eligible].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || b.appeal - a.appeal,
  );

  const picked = [];
  const perCat = new Map();
  const seen = new Set();
  for (const p of sorted) {
    if (picked.length >= count) break;
    // Una sola vez cada artículo y cada marca (primera palabra) por categoría.
    const titleKey = normalizeText(p.shortTitle ?? p.title);
    const brandKey = `${p.category}|${normalizeText(p.title).split(" ")[0]}`;
    const n = perCat.get(p.category) ?? 0;
    if (!p.featured && (seen.has(titleKey) || seen.has(brandKey) || n >= perCategory)) {
      continue;
    }
    picked.push(p);
    perCat.set(p.category, n + 1);
    seen.add(titleKey).add(brandKey);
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
  const counters = new Map();
  for (const p of products) {
    const n = counters.get(p.category) ?? 0;
    rankInCategory.set(p, n);
    counters.set(p.category, n + 1);
  }
  return products
    .map((p, index) => ({ p, index }))
    .sort(
      (a, b) =>
        Number(b.p.featured) - Number(a.p.featured) ||
        rankInCategory.get(a.p) - rankInCategory.get(b.p) ||
        a.index - b.index,
    )
    .map(({ p }) => p);
}
