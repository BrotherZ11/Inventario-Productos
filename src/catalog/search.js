// Motor de búsqueda del catálogo: tolera tildes, mayúsculas, plurales,
// palabras en cualquier orden, sinónimos habituales y erratas.
import { normalizeText } from "../lib/format.js";

// Palabras sin significado para buscar ("funda PARA móvil").
const STOPWORDS = new Set([
  "a",
  "al",
  "con",
  "de",
  "del",
  "el",
  "en",
  "la",
  "las",
  "lo",
  "los",
  "o",
  "para",
  "por",
  "sin",
  "su",
  "un",
  "una",
  "unos",
  "unas",
  "y",
]);

// Grupos de términos equivalentes (ya normalizados y en singular).
const SYNONYM_GROUPS = [
  ["auricular", "casco", "headphone", "earbud", "airpod"],
  ["movil", "smartphone", "telefono", "celular", "iphone", "galaxy"],
  ["portatil", "laptop", "notebook"],
  ["ordenador", "pc", "computador", "computadora"],
  ["tele", "television", "televisor", "tv"],
  ["altavoz", "bafle", "speaker"],
  ["reloj", "smartwatch"],
  ["camara", "webcam"],
  ["nino", "infantil", "kid"],
  ["bebe", "baby"],
  ["perro", "canino", "cachorro"],
  ["gato", "felino"],
  ["lampara", "luz", "foco", "bombilla", "flexo"],
  ["coche", "auto", "automovil", "vehiculo"],
  ["bici", "bicicleta"],
  ["cargador", "adaptador"],
  ["mochila", "bolsa", "bolso"],
];

/**
 * Raíz aproximada de una palabra en español, para que singular y plural
 * coincidan: "auriculares" → "auricular", "luces" → "luz", "relojes" → "reloj".
 * Se aplica igual a la consulta y al catálogo, así que basta con que sea
 * consistente.
 */
export function stem(word) {
  let w = word;
  if (w.length > 4 && w.endsWith("ces")) return `${w.slice(0, -3)}z`;
  if (w.length > 3 && w.endsWith("s") && !/\d/.test(w)) w = w.slice(0, -1);
  if (w.length > 3 && /[rlndj]e$/.test(w)) w = w.slice(0, -1);
  return w;
}

/** Divide un texto en palabras normalizadas ("USB-C" → ["usb", "c"]). */
export function tokenize(text) {
  return normalizeText(text)
    .split(/[^a-z0-9ñ]+/)
    .filter(Boolean);
}

const SYNONYMS = new Map();
for (const group of SYNONYM_GROUPS) {
  const stems = group.map(stem);
  for (const s of stems) SYNONYMS.set(s, stems);
}

/** Palabras (en raíz) que se indexan de un producto. */
export function buildSearchTokens(title, category = "") {
  return {
    title: tokenize(title).map(stem),
    category: tokenize(category).map(stem),
  };
}

/** Palabras útiles de la consulta (sin palabras vacías, salvo si no queda nada). */
function queryWords(query) {
  const words = tokenize(query);
  const meaningful = words.filter((w) => !STOPWORDS.has(w));
  return meaningful.length ? meaningful : words;
}

/** Términos (en raíz) con los que se busca. */
export function parseQuery(query) {
  return queryWords(query).map(stem);
}

// Cuánto encaja un término con una palabra del catálogo:
// 3 = idéntica, 2 = la palabra empieza por el término, 0 = nada.
function wordMatch(term, word) {
  if (word === term) return 3;
  if (term.length >= 2 && word.startsWith(term)) return 2;
  return 0;
}

/**
 * Puntúa un término contra un producto. El último término de la consulta
 * admite prefijos aunque sea corto ("auric" mientras se escribe).
 */
function scoreTerm(term, tokens) {
  const alternatives = SYNONYMS.get(term) ?? [term];
  let best = 0;

  tokens.title.forEach((word, position) => {
    for (const alt of alternatives) {
      const match = wordMatch(alt, word);
      if (!match) continue;
      // Más peso si aparece al principio del título (suele ser el producto).
      const positionBonus = position < 3 ? 3 : position < 8 ? 1.5 : 0;
      const synonymPenalty = alt === term ? 0 : 1;
      best = Math.max(best, match * 2 + positionBonus - synonymPenalty);
    }
  });

  for (const word of tokens.category) {
    for (const alt of alternatives) {
      if (wordMatch(alt, word)) best = Math.max(best, 4);
    }
  }

  // Números y modelos ("x6", "128gb") pueden ir pegados a otras letras.
  if (!best && term.length >= 3 && /\d/.test(term)) {
    if (tokens.title.some((w) => w.includes(term))) best = 2;
  }

  return best;
}

/** Puntuación de relevancia de un producto para unos términos (0 = no encaja). */
export function scoreProduct(product, terms) {
  let total = 0;
  for (const term of terms) {
    const score = scoreTerm(term, product.tokens);
    if (!score) return 0;
    total += score;
  }
  return total;
}

// ---- Tolerancia a erratas ------------------------------------------------

/** Distancia de edición (Levenshtein) con corte temprano si supera `max`. */
export function editDistance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, curr[j]);
    }
    if (rowMin > max) return max + 1;
    prev = curr;
  }
  return prev[b.length];
}

const vocabularies = new WeakMap();

/**
 * Vocabulario del catálogo: raíz → { frequency, word }, donde `word` es la
 * forma escrita más habitual (para mostrar "Quizás quisiste decir…").
 * Se calcula una vez por lista de productos.
 */
function getVocabulary(products) {
  let vocab = vocabularies.get(products);
  if (vocab) return vocab;

  const surfaces = new Map(); // raíz → Map(palabra → usos)
  for (const p of products) {
    for (const word of new Set([...tokenize(p.title), ...tokenize(p.category)])) {
      if (word.length < 3 || /\d/.test(word)) continue;
      const root = stem(word);
      const counts = surfaces.get(root) ?? new Map();
      counts.set(word, (counts.get(word) ?? 0) + 1);
      surfaces.set(root, counts);
    }
  }

  vocab = new Map();
  for (const [root, counts] of surfaces) {
    let frequency = 0;
    let word = root;
    let wordCount = 0;
    for (const [w, n] of counts) {
      frequency += n;
      if (n > wordCount) [word, wordCount] = [w, n];
    }
    vocab.set(root, { frequency, word });
  }
  vocabularies.set(products, vocab);
  return vocab;
}

/** Palabra del catálogo más parecida a `term` (o null si ninguna se parece). */
function correctTerm(term, vocab) {
  if (vocab.has(term) || term.length < 4 || /\d/.test(term)) return term;
  // Si alguna palabra empieza así, no es una errata: se está escribiendo.
  for (const word of vocab.keys()) if (word.startsWith(term)) return term;

  const maxDistance = term.length >= 8 ? 2 : 1;
  let best = null;
  let bestDistance = maxDistance + 1;
  let bestFrequency = 0;
  for (const [word, { frequency }] of vocab) {
    const d = editDistance(term, word, maxDistance);
    if (d < bestDistance || (d === bestDistance && frequency > bestFrequency)) {
      best = word;
      bestDistance = d;
      bestFrequency = frequency;
    }
  }
  return bestDistance <= maxDistance ? best : null;
}

function rank(products, terms) {
  const scored = [];
  for (const product of products) {
    const score = scoreProduct(product, terms);
    if (score > 0) scored.push({ product, score });
  }
  return sortScored(scored);
}

// A igual relevancia, primero lo que se vende mejor (ver ranking.js).
function sortScored(scored) {
  scored.sort(
    (a, b) => b.score - a.score || (b.product.appeal ?? 0) - (a.product.appeal ?? 0),
  );
  return scored.map((s) => s.product);
}

/**
 * Último recurso con varias palabras: productos que contienen alguna de
 * ellas, primero los que contienen más.
 */
function rankPartial(products, terms) {
  const scored = [];
  for (const product of products) {
    let matched = 0;
    let score = 0;
    for (const term of terms) {
      const s = scoreTerm(term, product.tokens);
      if (s) {
        matched += 1;
        score += s;
      }
    }
    if (matched) scored.push({ product, score: matched * 100 + score });
  }
  return sortScored(scored);
}

/**
 * Busca en el catálogo. Si no hay productos con todas las palabras, prueba
 * a corregir erratas y, si tampoco, muestra los que tienen alguna palabra.
 * @returns {{ results: object[], correctedQuery: string | null, partial: boolean }}
 *   `correctedQuery`: se muestran los resultados de una corrección ortográfica.
 *   `partial`: ningún producto contiene todas las palabras buscadas.
 */
export function searchCatalog(products, query) {
  const none = { results: [], correctedQuery: null, partial: false };
  const words = queryWords(query);
  const terms = words.map(stem);
  if (!terms.length) return { ...none, results: products };

  const results = rank(products, terms);
  if (results.length) return { ...none, results };

  const vocab = getVocabulary(products);
  const corrected = terms.map((t) => correctTerm(t, vocab));
  const changed = corrected.some((t, i) => t !== null && t !== terms[i]);

  if (changed && corrected.every((t) => t !== null)) {
    const fuzzy = rank(products, corrected);
    if (fuzzy.length) {
      const display = corrected.map((t, i) =>
        t === terms[i] ? words[i] : (vocab.get(t)?.word ?? t),
      );
      return { ...none, results: fuzzy, correctedQuery: display.join(" ") };
    }
  }

  if (terms.length > 1) {
    const usable = corrected.map((t, i) => t ?? terms[i]);
    const partial = rankPartial(products, usable);
    if (partial.length) return { ...none, results: partial, partial: true };
  }

  return none;
}
