// Publicaciones del día para el canal de WhatsApp (página /difundir).
//
// Cada día propone, sin repetir de un día para otro:
// - Chollo del día: uno de los productos más atractivos con un buen descuento.
// - Destacados: productos atractivos de categorías y marcas distintas.
// - Novedades: lo que ha llegado en la última semana.
// La selección depende solo de la fecha y del catálogo: el mismo día da la
// misma propuesta en cualquier dispositivo. Los vendidos nunca salen.
import { formatPrice } from "../lib/format.js";

const DAY_MS = 86_400_000;
const DEAL_MIN_DISCOUNT = 20;
const DEAL_POOL = 90; // ~3 meses sin repetir chollo
const FEATURED_POOL = 300;
const FEATURED_MIN_PRICE = 15;
const NEWS_WINDOW_DAYS = 7;

/** Número de día (en la fecha local), para rotar las propuestas. */
export function dayNumber(date) {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS,
  );
}

const eligible = (p) => !p.sold && p.image && p.price != null;
const byAppeal = (a, b) => (b.appeal ?? 0) - (a.appeal ?? 0) || a.id.localeCompare(b.id);

/**
 * Elige `count` productos de `list` empezando en `start` (y dando la vuelta),
 * sin repetir categoría ni marca entre ellos ni con `taken`. Si no hay
 * suficientes variados, completa con los siguientes.
 */
function pickVaried(list, start, count, taken) {
  const usedIds = new Set(taken.map((p) => p.id));
  const usedCats = new Set(taken.map((p) => p.category));
  const usedBrands = new Set(taken.map((p) => p.brandSlug).filter(Boolean));
  const picked = [];
  const rotated = [...list.slice(start), ...list.slice(0, start)].filter(
    (p) => !usedIds.has(p.id),
  );
  for (const p of rotated) {
    if (picked.length >= count) break;
    if (usedCats.has(p.category) || (p.brandSlug && usedBrands.has(p.brandSlug)))
      continue;
    picked.push(p);
    usedCats.add(p.category);
    if (p.brandSlug) usedBrands.add(p.brandSlug);
  }
  for (const p of rotated) {
    if (picked.length >= count) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return picked;
}

/**
 * @returns {{ deal: object|null, featured: object[], news: object[] }}
 */
export function getDailyPicks(
  products,
  date = new Date(),
  { featured = 3, news = 3 } = {},
) {
  const day = dayNumber(date);
  const pool = products.filter(eligible).sort(byAppeal);

  const deals = pool
    .filter((p) => (p.discount ?? 0) >= DEAL_MIN_DISCOUNT)
    .slice(0, DEAL_POOL);
  const deal = deals.length ? deals[day % deals.length] : (pool[0] ?? null);
  const taken = deal ? [deal] : [];

  const newest = Math.max(0, ...pool.map((p) => p.date?.getTime() ?? 0));
  const recent = pool.filter(
    (p) => p.date && newest - p.date.getTime() <= NEWS_WINDOW_DAYS * DAY_MS,
  );
  const newsPicks = recent.length
    ? pickVaried(recent, (day * news) % recent.length, news, taken)
    : [];
  taken.push(...newsPicks);

  const candidates = pool
    .filter((p) => p.price >= FEATURED_MIN_PRICE)
    .slice(0, FEATURED_POOL);
  const featuredPicks = candidates.length
    ? pickVaried(candidates, (day * featured) % candidates.length, featured, taken)
    : [];

  return { deal, featured: featuredPicks, news: newsPicks };
}

export const PROMO_LABELS = {
  deal: "Chollo del día",
  featured: "Destacado",
  news: "Novedad",
};

const PROMO_EMOJI = { deal: "🔥", featured: "⭐", news: "🆕" };

/** Línea de precio con el formato de WhatsApp (*negrita*, ~tachado~). */
function priceLine(p) {
  const price = `*${formatPrice(p.price)}*`;
  return p.discount != null
    ? `${price} ~${formatPrice(p.originalPrice)}~ en Amazon (−${p.discount} %)`
    : price;
}

/** Texto de una publicación de un producto. */
export function promoCaption(product, kind, url) {
  return [
    `${PROMO_EMOJI[kind]} *${PROMO_LABELS[kind].toUpperCase()}*`,
    "",
    `*${product.shortTitle}*`,
    priceLine(product),
    "",
    "✅ Nuevo y precintado",
    product.stock > 1 ? `📦 Quedan ${product.stock} unidades` : "📦 Última unidad",
    "",
    `👉 ${url}`,
  ].join("\n");
}

/** Resumen del día con todos los productos, para una sola publicación. */
export function promoSummary(picks, date, urlFor, storeUrl) {
  const when = date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const items = [
    ...(picks.deal ? [[picks.deal, "deal"]] : []),
    ...picks.news.map((p) => [p, "news"]),
    ...picks.featured.map((p) => [p, "featured"]),
  ];
  return [
    `☀️ *Ofertas de hoy*, ${when}`,
    "",
    ...items.map(
      ([p, kind]) =>
        `${PROMO_EMOJI[kind]} ${p.shortTitle}: *${formatPrice(p.price)}*${
          p.discount != null ? ` (−${p.discount} %)` : ""
        }\n${urlFor(p)}`,
    ),
    "",
    "Todo nuevo y precintado. Pago con Bizum y entrega en mano o envío.",
    `🛍️ Catálogo completo: ${storeUrl}`,
  ].join("\n");
}
