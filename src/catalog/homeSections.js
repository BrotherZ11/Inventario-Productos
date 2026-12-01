// Selección de productos y accesos de la portada.
//
// Orden de la portada (ver HomePage.jsx), de más a menos capacidad de venta:
//   1. Productos Top     → marcas que todo el mundo conoce: generan confianza.
//   2. Por menos de 20 € → compra por impulso, sin pensarlo mucho.
//   3. Categorías        → para quien aún no ha encontrado nada.
//   4. Novedades         → lo último que ha llegado (para quien vuelve).
//   5. Marcas            → acceso directo por marca.
//
// Ningún producto se repite entre el hero y los carruseles, y en cada
// carrusel hay variedad de marcas y categorías (sin tres Cressi seguidos ni
// el mismo reloj en dos colores).
import { slugify } from "../lib/format.js";
import {
  TOP_LIST_SIZE,
  filterByPrice,
  getLatest,
  getStoreStats,
  sortByAppeal,
} from "./catalog.js";
import { getTopProducts } from "./ranking.js";

// Novedades: se elige entre los productos más recientes (no solo los 12
// últimos), dando prioridad a los más atractivos.
const NEW_POOL = 48;

const VARIETY = { perCategory: 3, brandAcrossCategories: true };

/**
 * @param {object[]} products
 * @param {{ name: string, count: number }[]} categories
 * @param {{ slug: string, name: string, count: number }[]} brands
 * @param {number} railSize  Productos por carrusel.
 */
export function getHomeSections(products, categories, brands, railSize) {
  const topList = getTopProducts(products, TOP_LIST_SIZE, {
    perCategory: 6,
    perBrand: 2,
  });
  const top = getTopProducts(topList, railSize, {
    perCategory: 2,
    brandAcrossCategories: true,
  });

  const shown = new Set(top.map((p) => p.id));
  const notShown = (list) => list.filter((p) => !shown.has(p.id));
  const remember = (list) => {
    for (const p of list) shown.add(p.id);
    return list;
  };

  // Escaparate del hero: cuatro productos destacados de categorías distintas.
  const showcase = remember(getTopProducts(notShown(topList), 4, { perCategory: 1 }));
  const budget = remember(
    getTopProducts(notShown(filterByPrice(products, "0-20")), railSize, VARIETY),
  );
  const latest = remember(
    getTopProducts(notShown(getLatest(products, NEW_POOL)), railSize, VARIETY),
  );

  const tiles = categories.map((c) => ({
    ...c,
    image: sortByAppeal(products.filter((p) => p.category === c.name && p.image))[0]
      ?.image,
  }));

  return {
    topIds: new Set(topList.map((p) => p.id)),
    sections: {
      stats: getStoreStats(products),
      top,
      showcase,
      budget,
      latest,
      tiles,
      brands: getFeaturedBrands(products, brands),
    },
  };
}

/**
 * Marcas para la portada: primero las que conoce todo el mundo (LEGO, Bosch…,
 * ver brands.js), después las reconocidas en su sector y luego las que tienen
 * más productos. Solo marcas con al menos 2 productos (3 si no es conocida):
 * una marca con un solo producto llevaría a una página casi vacía.
 */
export function getFeaturedBrands(products, brands, count = 20) {
  const tier = new Map();
  for (const p of products) {
    // Solo si la marca conocida es la del propio producto (no «Kit de BIC
    // con licencia del FC Barcelona»).
    if (!p.brand || p.brandSlug !== slugify(p.brand.name)) continue;
    const t = p.brand.mega ? 0 : p.brand.tier;
    tier.set(p.brandSlug, Math.min(tier.get(p.brandSlug) ?? 3, t));
  }
  return brands
    .map((b, i) => ({ ...b, rank: (tier.get(b.slug) ?? 3) * 10_000 + i }))
    .filter((b) => b.count >= 2 && (tier.has(b.slug) || b.count >= 3))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, count)
    .map(({ slug, name, count: n }) => ({ slug, name, count: n }));
}
