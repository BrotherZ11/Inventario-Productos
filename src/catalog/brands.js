// Detección de marcas conocidas en los títulos de producto.
//
// Nivel 1: marcas y franquicias que conoce prácticamente cualquier comprador
//          (Apple, Samsung, LEGO, Disney, Bosch…). Tienen demanda propia.
//          Las más famosas de todas se marcan además como `mega`.
// Nivel 2: marcas reconocidas dentro de su sector (Cressi en buceo, EZVIZ en
//          vigilancia, imoo en relojes infantiles…).
//
// Solo cuenta la marca del FABRICANTE: "Funda compatible con iPhone" o
// "Soporte para Samsung" no son productos de Apple ni de Samsung.
import { normalizeText } from "../lib/format.js";

/** clave normalizada (1–3 palabras) → nombre para mostrar. */
const TIER_1 = {
  apple: "Apple",
  samsung: "Samsung",
  xiaomi: "Xiaomi",
  huawei: "Huawei",
  honor: "Honor",
  oppo: "OPPO",
  realme: "realme",
  oneplus: "OnePlus",
  google: "Google",
  sony: "Sony",
  playstation: "PlayStation",
  nintendo: "Nintendo",
  xbox: "Xbox",
  microsoft: "Microsoft",
  lenovo: "Lenovo",
  hp: "HP",
  dell: "Dell",
  asus: "ASUS",
  acer: "Acer",
  msi: "MSI",
  logitech: "Logitech",
  razer: "Razer",
  corsair: "Corsair",
  jbl: "JBL",
  bose: "Bose",
  sennheiser: "Sennheiser",
  beats: "Beats",
  marshall: "Marshall",
  anker: "Anker",
  soundcore: "Soundcore",
  ugreen: "UGREEN",
  belkin: "Belkin",
  "tp-link": "TP-Link",
  amazon: "Amazon",
  kindle: "Kindle",
  philips: "Philips",
  braun: "Braun",
  "oral-b": "Oral-B",
  remington: "Remington",
  babyliss: "BaByliss",
  rowenta: "Rowenta",
  tefal: "Tefal",
  moulinex: "Moulinex",
  krups: "Krups",
  "de'longhi": "De'Longhi",
  delonghi: "De'Longhi",
  nespresso: "Nespresso",
  "dolce gusto": "Dolce Gusto",
  cecotec: "Cecotec",
  taurus: "Taurus",
  bosch: "Bosch",
  siemens: "Siemens",
  dyson: "Dyson",
  roborock: "Roborock",
  dreame: "Dreame",
  ecovacs: "Ecovacs",
  irobot: "iRobot",
  roomba: "Roomba",
  eufy: "eufy",
  lego: "LEGO",
  playmobil: "Playmobil",
  hasbro: "Hasbro",
  mattel: "Mattel",
  "hot wheels": "Hot Wheels",
  barbie: "Barbie",
  nerf: "Nerf",
  "fisher-price": "Fisher-Price",
  funko: "Funko",
  chicco: "Chicco",
  vtech: "VTech",
  garmin: "Garmin",
  fitbit: "Fitbit",
  amazfit: "Amazfit",
  casio: "Casio",
  gopro: "GoPro",
  dji: "DJI",
  insta360: "Insta360",
  canon: "Canon",
  nikon: "Nikon",
  polaroid: "Polaroid",
  makita: "Makita",
  dewalt: "DeWalt",
  "black+decker": "Black+Decker",
  einhell: "Einhell",
  karcher: "Kärcher",
  stanley: "Stanley",
  gardena: "Gardena",
  intex: "Intex",
  bestway: "Bestway",
  adidas: "adidas",
  nike: "Nike",
  puma: "Puma",
  reebok: "Reebok",
  "ray-ban": "Ray-Ban",
  oakley: "Oakley",
  nivea: "NIVEA",
  wahl: "Wahl",
  ninja: "Ninja",
  cosori: "COSORI",
  kenwood: "Kenwood",
  "russell hobbs": "Russell Hobbs",
  sandisk: "SanDisk",
  kingston: "Kingston",
  lexar: "Lexar",
  energizer: "Energizer",
  duracell: "Duracell",
  xplora: "XPLORA",
  // Franquicias con mucha demanda por sí mismas.
  disney: "Disney",
  pixar: "Pixar",
  marvel: "Marvel",
  "star wars": "Star Wars",
  "harry potter": "Harry Potter",
  pokemon: "Pokémon",
  minecraft: "Minecraft",
  "real madrid": "Real Madrid",
  "fc barcelona": "FC Barcelona",
};

const TIER_2 = {
  // Marca blanca: se busca antes que "amazon" porque se prueban primero las
  // claves más largas.
  "amazon basics": "Amazon Basics",
  baseus: "Baseus",
  tapo: "Tapo",
  arlo: "Arlo",
  blink: "Blink",
  ezviz: "EZVIZ",
  imoo: "imoo",
  cressi: "Cressi",
  seac: "SEAC",
  aiper: "AIPER",
  wybot: "WYBOT",
  ottocast: "Ottocast",
  sihoo: "SIHOO",
  wavlink: "WAVLINK",
  iniu: "INIU",
  lisen: "LISEN",
  klim: "KLIM",
  retekess: "Retekess",
  rainpoint: "RAINPOINT",
  ctronics: "Ctronics",
  junsun: "JUNSUN",
};

// Dentro del nivel 1, las que conoce absolutamente todo el mundo en España:
// van delante en Productos Top.
const MEGA_BRANDS = new Set([
  "Apple",
  "Samsung",
  "Xiaomi",
  "Huawei",
  "Sony",
  "PlayStation",
  "Nintendo",
  "Xbox",
  "Google",
  "Amazon",
  "Philips",
  "Bosch",
  "Braun",
  "Oral-B",
  "Remington",
  "Dyson",
  "Cecotec",
  "JBL",
  "HP",
  "Lenovo",
  "Logitech",
  "LEGO",
  "Playmobil",
  "Mattel",
  "Barbie",
  "Hot Wheels",
  "Disney",
  "Pixar",
  "Marvel",
  "Star Wars",
  "Harry Potter",
  "Pokémon",
  "Minecraft",
  "Real Madrid",
  "FC Barcelona",
  "Nike",
  "adidas",
  "Reebok",
  "Puma",
]);

// Palabras tras las que una marca NO es el fabricante ("compatible con Apple").
const NOT_MAKER_BEFORE = new Set(["para", "compatible", "con", "for", "como", "tipo"]);

// La marca del fabricante suele ir en las primeras palabras del título.
const MAKER_WINDOW = 4;

// Marcas que también son palabras comunes ("disfraz de ninja", "peluche
// puma"): solo cuentan como primera palabra del título.
const ONLY_FIRST = new Set([
  "Ninja",
  "Puma",
  "Honor",
  "Stanley",
  "Marshall",
  "Canon",
  "Taurus",
  "Blink",
]);

const words = (title) =>
  normalizeText(title)
    .replace(/[^a-z0-9+&'-]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

function lookup(list, i) {
  for (const size of [3, 2, 1]) {
    const key = list.slice(i, i + size).join(" ");
    if (TIER_1[key]) {
      const name = TIER_1[key];
      return MEGA_BRANDS.has(name) ? { name, tier: 1, mega: true } : { name, tier: 1 };
    }
    if (TIER_2[key]) return { name: TIER_2[key], tier: 2 };
  }
  return null;
}

const FRANCHISES = new Set([
  "Disney",
  "Pixar",
  "Marvel",
  "Star Wars",
  "Harry Potter",
  "Pokémon",
  "Minecraft",
  "Real Madrid",
  "FC Barcelona",
  "LEGO",
]);

/**
 * Marca conocida que fabrica el producto, o null. `mega` indica una marca
 * de nivel 1 que conoce todo el mundo.
 * @returns {{ name: string, tier: 1 | 2, mega?: boolean } | null}
 */
export function detectBrand(title) {
  const list = words(title);
  let best = null;
  for (let i = 0; i < list.length; i++) {
    // "(No compatible con discos Disney)": lo que va tras "compatible" no es la marca.
    if (list[i - 1] === "compatible" || list[i - 2] === "compatible") break;
    if (NOT_MAKER_BEFORE.has(list[i - 1])) continue;
    const found = lookup(list, i);
    if (!found) continue;
    // Fabricante: al principio del título. Franquicias (Disney, LEGO,
    // Real Madrid…): en cualquier posición, porque suelen ir tras la marca.
    const isFranchise = found.tier === 1 && FRANCHISES.has(found.name);
    if (ONLY_FIRST.has(found.name) && i > 0) continue;
    if (i < MAKER_WINDOW || isFranchise) {
      if (!best || found.tier < best.tier) best = found;
      if (best.tier === 1) break;
    }
  }
  return best;
}

// Tipos de producto con mucha demanda general (raíces normalizadas).
const HIGH_DEMAND = [
  "auricular",
  "airpod",
  "power bank",
  "bateria externa",
  "cargador",
  "smartwatch",
  "reloj inteligente",
  "altavoz",
  "freidora",
  "aspirador",
  "robot aspirador",
  "cafetera",
  "secador",
  "plancha de pelo",
  "cortapelo",
  "afeitadora",
  "cepillo electrico",
  "cepillo de dientes",
  "tablet",
  "camara de vigilancia",
  "camara vigilancia",
  "mando",
  "consola",
  "patinete",
  "zapatilla",
  "mochila",
  "ssd",
  "disco duro",
  "raton",
  "teclado",
  "monitor",
  "proyector",
  "carplay",
  "localizador",
  "airtag",
  "silla de oficina",
  "silla gaming",
  "juego de mesa",
];

const DEMAND_PATTERN = new RegExp(`\\b(${HIGH_DEMAND.join("|")})`);

/** El producto es de un tipo con mucha demanda general. */
export function isHighDemand(title) {
  return DEMAND_PATTERN.test(normalizeText(title));
}
