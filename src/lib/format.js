const LOCALE = "es-ES";

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "EUR",
});

/** Minúsculas y sin tildes/diacríticos, para búsquedas y comparaciones. */
export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Convierte un precio en número. Acepta números y textos como "12,50",
 * "1.234,56 €", "1,234.56" o "12.5". Devuelve `null` si no es interpretable.
 */
export function parsePrice(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value == null) return null;

  let s = String(value).replace(/[^\d.,-]/g, "");
  if (!/\d/.test(s)) return null;

  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");

  if (lastComma !== -1 && lastDot !== -1) {
    // Ambos separadores: el último es el decimal.
    s =
      lastComma > lastDot ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (lastComma !== -1) {
    // Solo comas: una = decimal; varias = miles.
    s = s.split(",").length > 2 ? s.replace(/,/g, "") : s.replace(",", ".");
  } else if (s.split(".").length > 2) {
    // Varios puntos = separador de miles.
    s = s.replace(/\./g, "");
  }

  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

export function formatPrice(value) {
  return typeof value === "number" && Number.isFinite(value)
    ? currencyFormatter.format(value)
    : null;
}

const isValidDate = (d) => d instanceof Date && !Number.isNaN(d.getTime());

// Días entre el epoch de Google Sheets (30/12/1899) y el de Unix.
const SHEETS_EPOCH_OFFSET_DAYS = 25569;
const MS_PER_DAY = 86_400_000;

/**
 * Interpreta una fecha procedente de la hoja de cálculo. Soporta:
 * objetos Date, el formato gviz "Date(2024,0,15)", números de serie de
 * Sheets, epoch en ms, "dd/mm/aaaa" (o con "-" / "."), ISO y lo que
 * entienda `Date.parse`. Devuelve `null` si no es una fecha válida.
 */
export function parseDate(value) {
  if (value == null || value === "") return null;
  if (value instanceof Date) return isValidDate(value) ? value : null;

  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    // Valores pequeños: número de serie de Sheets (días); grandes: epoch en ms.
    const ms = value < 1e6 ? (value - SHEETS_EPOCH_OFFSET_DAYS) * MS_PER_DAY : value;
    const d = new Date(ms);
    return isValidDate(d) ? d : null;
  }

  const s = String(value).trim();
  if (!s) return null;

  const gviz = s.match(/^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+),(\d+))?\)$/);
  if (gviz) {
    const [y, m, d, h, min, sec] = gviz.slice(1).map((n) => Number(n ?? 0));
    const date = new Date(y, m, d, h, min, sec);
    return isValidDate(date) ? date : null;
  }

  const dmy = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})(?:\s.*)?$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    let year = Number(dmy[3]);
    if (dmy[3].length === 2) year += 2000;
    const date = new Date(year, month - 1, day);
    // Rechaza desbordes como 31/02.
    return isValidDate(date) && date.getMonth() === month - 1 ? date : null;
  }

  const parsed = new Date(s);
  return isValidDate(parsed) ? parsed : null;
}

/** Porcentaje de descuento (entero) o `null` si no hay una rebaja real. */
export function getDiscountPercent(price, originalPrice) {
  if (price == null || originalPrice == null || originalPrice <= price) {
    return null;
  }
  return Math.round((1 - price / originalPrice) * 100) || null;
}

const numberFormatter = new Intl.NumberFormat(LOCALE);

/** Número con separador de miles ("2.874"). */
export function formatNumber(value) {
  return numberFormatter.format(value);
}

/** "1 producto" / "24 productos". */
export function pluralize(count, singular, plural = `${singular}s`) {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}

/**
 * Texto apto para URL: "Hogar/Cocina" → "hogar-cocina",
 * "Reloj Niños 4G" → "reloj-ninos-4g". Se corta por palabras a `max` caracteres.
 */
export function slugify(value, max = 80) {
  const slug = normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= max) return slug;
  const cut = slug.lastIndexOf("-", max);
  return slug.slice(0, cut > 20 ? cut : max);
}
