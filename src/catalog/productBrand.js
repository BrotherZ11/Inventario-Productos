// Marca de CADA producto, para el filtro por marca.
//
// brands.js solo reconoce marcas famosas (sirve para el ranking). Aquí se
// obtiene la marca de todos los productos, en este orden:
//
// 1. La columna «Marca» de la hoja, si existe y tiene valor (corrección manual).
// 2. Una marca conocida de brands.js (Bosch, UGREEN, Cressi…).
// 3. La primera palabra del título, porque en Amazon los fabricantes ponen
//    ahí su marca: «Ctronics Cámara de vigilancia…», «XEGA Cargador…».
//    Se descartan las palabras que no son marcas («Soporte», «Luz», «2»,
//    «LED»…). La pista más fiable sale del propio catálogo: una marca casi
//    nunca aparece en medio de otros títulos, mientras que «Soporte» o «Luz»
//    aparecen en cientos.
// 4. Una franquicia (Real Madrid, Disney…) en cualquier parte del título.
import { normalizeText, slugify } from "../lib/format.js";
import { detectBrand } from "./brands.js";

// Palabras frecuentes al principio de los títulos que no son marcas.
const GENERIC = new Set(
  [
    "para",
    "con",
    "de",
    "del",
    "el",
    "la",
    "los",
    "las",
    "un",
    "una",
    "y",
    "en",
    "the",
    "for",
    "with",
    "new",
    "nuevo",
    "nueva",
    "original",
    "generico",
    "led",
    "usb",
    "rgb",
    "hd",
    "uhd",
    "fhd",
    "lcd",
    "gps",
    "wifi",
    "wi-fi",
    "hdmi",
    "pack",
    "kit",
    "set",
    "lote",
    "juego",
    "xxl",
    "xl",
    "mini",
    "pro",
    "max",
    "plus",
    "smart",
    "solar",
    "magic",
    "solo",
    "prime",
    "premium",
    "super",
    "big",
    "soporte",
    "reloj",
    "radio",
    "cepillo",
    "mando",
    "luz",
    "luces",
    "gafas",
    "puerta",
    "camara",
    "coche",
    "barra",
    "llave",
    "bombilla",
    "mochila",
    "bomba",
    "dash",
    "walkie",
    "funda",
    "fundas",
    "tapa",
    "control",
    "fuente",
    "velas",
    "focos",
    "foco",
    "cortina",
    "tarjeta",
    "bandeja",
    "manguera",
    "collar",
    "manta",
    "robot",
    "sensor",
    "cadena",
    "antena",
    "surf",
    "spider",
    "wallet",
    "accesorios",
    "zapatos",
    "acero",
    "android",
    "pulpo",
    "valla",
    "power",
    "regalo",
    "bolsa",
    "lupa",
    "horno",
    "cubierta",
    "piscina",
    "piscinas",
    "lapiz",
    "modelos",
    "tienda",
    "pulsera",
    "gafa",
    "mastil",
    "nurse",
    "gotas",
    "toma",
    "link",
    "letras",
    "wave",
    "te",
    "life",
    "chip",
    "item",
    "salud",
    "lima",
    "pack",
    "panel",
    "cinta",
    "estatua",
    "toalla",
    "rueda",
    "palo",
    "calendario",
    "halloween",
    "karaoke",
    "esqueleto",
    "crema",
    "aceite",
    "tiras",
    "memoria",
    "tabla",
    "salida",
    "lux",
    "nano",
    "sky",
    "forever",
    "future",
    "american",
    "heart",
    "real",
    "estrecho",
    "calcetines",
    "juguete",
    "juguetes",
    "raqueta",
    "timbre",
    "marco",
    "pistolas",
    "enchufes",
    "enchufe",
    "pegatinas",
    "carcasa",
    "estuche",
    "palmera",
    "bidet",
    "fantasma",
    "macchina",
    "probioticos",
    "regletas",
    "tutores",
    "banetones",
    "apoyabrazos",
    "quitapelusas",
    "cuberterias",
    "pestillo",
    "cortacesped",
    "matamoscas",
    "portarrollos",
    "vinilos",
    "decoraciones",
    "articulaciones",
    "gigante",
    "lovely",
    "smiling",
    "starlink",
    "airtag",
    "iphone",
    "ipad",
    "auriculares",
    "altavoz",
    "cargador",
    "adaptador",
    "bateria",
    "telefono",
    "kids",
    "baby",
    "home",
    "car",
    "pet",
    "morado",
    "negro",
    "blanco",
    "rojo",
    "azul",
    "verde",
    "green",
    "black",
    "white",
    "red",
    "blue",
    "pink",
    "rosa",
    "gris",
    "gold",
    "silver",
    "golden",
    "dr",
    "da",
    "its",
    "all",
    "ce",
    "in",
    "on",
    "by",
    "air",
    "eco",
    "ultra",
  ].map(normalizeText),
);

// Primeras palabras que corresponden a una marca con otro nombre.
const ALIASES = { barcelona: "FC Barcelona" };

// Terminaciones típicas de sustantivos y adjetivos en español
// (atomizador, recortadora, estantería, pestillo, decoración…).
const SPANISH_SUFFIX =
  /(dor|dora|dores|doras|cion|ciones|sion|siones|eria|erias|illo|illa|illos|illas|ero|era|eros|eras|ble|bles|mente|ico|ica|icos|icas|oso|osa|osos|osas|ante|antes|ente|entes|aje|ajes|ito|ita|itos|itas|ores)$/;

// Cantidades y medidas: «2», «4+64G», «100W», «5X», «32GB», «2025».
const QUANTITY =
  /^\d+([.,+x×/-]\d+)*\s*(x|g|gb|tb|mb|mm|cm|m|w|v|mah|l|ml|kg|uds?|pcs|pzs|piezas|pack|en|k|p|hz|pulgadas)?$/i;

// Palabras del título en las que se busca una marca ya conocida.
const MID_WINDOW = 10;

const STRIP = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

/** Primera palabra del título, limpia de signos («LCLCTEK®» → «LCLCTEK»). */
export function firstWord(title) {
  const raw =
    String(title ?? "")
      .trim()
      .split(/\s+/)[0] ?? "";
  return raw.replace(/[®™©]/g, "").replace(STRIP, "");
}

const hasLetters = (w) => /\p{L}/u.test(w);
const isAllCaps = (w) => w === w.toUpperCase() && w !== w.toLowerCase();
// «ieGeek», «OiLiehu», «yAyusi»: mayúsculas en medio de la palabra.
const hasInnerCaps = (w) => /\p{Ll}\p{Lu}/u.test(w);
const hasSpanishAccent = (w) => /[áéíóúñ]/.test(w.toLowerCase());

/**
 * ¿Puede ser una marca la primera palabra del título?
 * `inside` es en cuántos OTROS títulos aparece la palabra en medio, y
 * `atStart` en cuántos aparece al principio (estadísticas del catálogo).
 */
export function looksLikeBrand(word, { inside = 0, atStart = 1 } = {}) {
  if (word.length < 2 || !hasLetters(word) || QUANTITY.test(word)) return false;
  if (/[^\p{L}\p{N}&+'.-]/u.test(word)) return false; // «1°edo», «2x/3»…
  const key = normalizeText(word);
  if (GENERIC.has(key)) return false;

  // Palabras en MAYÚSCULAS o con mayúsculas internas: así escriben su
  // nombre la mayoría de fabricantes. Solo se descartan si son muy comunes.
  if (isAllCaps(word) || hasInnerCaps(word)) {
    return inside < Math.max(5, atStart * 2);
  }

  // Palabras normales («Soporte», «Hikity»): solo es marca si no parece
  // español y casi no aparece en medio de otros títulos.
  if (hasSpanishAccent(word) || SPANISH_SUFFIX.test(key)) return false;
  return inside < Math.max(3, atStart / 2);
}

/** Cuenta, para cada palabra, en cuántos títulos aparece al principio y en medio. */
function wordStats(products) {
  const atStart = new Map();
  const inside = new Map();
  for (const p of products) {
    const words = normalizeText(p.title)
      .split(/\s+/)
      .map((w) => w.replace(STRIP, ""))
      .filter(Boolean);
    if (!words.length) continue;
    atStart.set(words[0], (atStart.get(words[0]) ?? 0) + 1);
    for (const w of new Set(words.slice(1))) inside.set(w, (inside.get(w) ?? 0) + 1);
  }
  return { atStart, inside };
}

function knownBrandFor(product) {
  const known = product.brand !== undefined ? product.brand : detectBrand(product.title);
  if (!known) return { maker: null, franchise: null };
  // Franquicias (Disney, Real Madrid…) que no van al principio: el producto
  // suele ser de otro fabricante («BIC Kids Kit de colorear FC Barcelona»).
  const atStart = normalizeText(product.title).startsWith(normalizeText(known.name));
  const isFranchise = FRANCHISE_NAMES.has(known.name);
  return isFranchise && !atStart
    ? { maker: null, franchise: known.name }
    : { maker: known.name, franchise: null };
}

const FRANCHISE_NAMES = new Set([
  "Disney",
  "Pixar",
  "Marvel",
  "Star Wars",
  "Harry Potter",
  "Pokémon",
  "Minecraft",
  "Real Madrid",
  "FC Barcelona",
]);

/**
 * Añade `brandName` (nombre para mostrar o null) y `brandSlug` (para la URL)
 * a cada producto. Las variantes de una marca («CRESSI» y «Cressi») se
 * unifican: se usa el nombre de brands.js o, si no, la forma más frecuente.
 * `p.manualBrand` es el valor de la columna «Marca» de la hoja (opcional).
 */
export function assignBrands(products) {
  const stats = wordStats(products);

  const raw = products.map((p) => {
    if (p.manualBrand) return { name: p.manualBrand, preferred: true };
    const { maker, franchise } = knownBrandFor(p);
    if (maker) return { name: maker, preferred: true };
    const word = firstWord(p.title);
    const key = normalizeText(word);
    if (ALIASES[key]) return { name: ALIASES[key], preferred: true };
    const atStart = stats.atStart.get(key) ?? 1;
    // Las apariciones en medio del propio título no cuentan.
    const inside = stats.inside.get(key) ?? 0;
    if (looksLikeBrand(word, { inside, atStart }))
      return { name: word, preferred: false };
    if (franchise) return { name: franchise, preferred: true };
    return null;
  });

  // Segunda pasada: en los títulos que empiezan por una palabra genérica
  // («Enchufes inalámbricos ANTELA…») se busca, en las primeras palabras, una
  // marca que ya se haya detectado al principio de otros títulos.
  const found = new Set(raw.filter(Boolean).map((b) => slugify(b.name)));
  products.forEach((p, i) => {
    if (raw[i]) return;
    const words = String(p.title).split(/\s+/).slice(1, MID_WINDOW);
    for (const w of words) {
      const word = w.replace(/[®™©]/g, "").replace(STRIP, "");
      if (word.length < 3 || !(isAllCaps(word) || hasInnerCaps(word))) continue;
      if (GENERIC.has(normalizeText(word)) || QUANTITY.test(word)) continue;
      if (found.has(slugify(word))) {
        raw[i] = { name: word, preferred: false };
        return;
      }
    }
  });

  // Nombre a mostrar de cada marca: el de brands.js / la hoja, o el más usado.
  const variants = new Map(); // slug → Map(nombre → votos)
  for (const b of raw) {
    if (!b) continue;
    const slug = slugify(b.name);
    if (!slug) continue;
    const votes = variants.get(slug) ?? new Map();
    votes.set(b.name, (votes.get(b.name) ?? 0) + (b.preferred ? 1000 : 1));
    variants.set(slug, votes);
  }
  const display = new Map();
  for (const [slug, votes] of variants) {
    display.set(slug, [...votes].reduce((a, b) => (b[1] > a[1] ? b : a))[0]);
  }

  return products.map((p, i) => {
    const slug = raw[i] ? slugify(raw[i].name) : "";
    return {
      ...p,
      brandName: slug ? display.get(slug) : null,
      brandSlug: slug || null,
    };
  });
}

/**
 * Marcas de una lista de productos con su número de productos, de más a
 * menos productos (a igualdad, por orden alfabético).
 * @returns {{ slug: string, name: string, count: number }[]}
 */
export function getBrands(products) {
  const counts = new Map();
  for (const p of products) {
    if (!p.brandSlug) continue;
    const entry = counts.get(p.brandSlug);
    if (entry) entry.count += 1;
    else counts.set(p.brandSlug, { slug: p.brandSlug, name: p.brandName, count: 1 });
  }
  return [...counts.values()].sort(
    (a, b) => b.count - a.count || collator.compare(a.name, b.name),
  );
}

const collator = new Intl.Collator("es", { sensitivity: "base", numeric: true });
