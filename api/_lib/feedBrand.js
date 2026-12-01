// Marca de un producto para los catálogos de Google, Meta y Pinterest.

// Palabras en mayúsculas al principio del título que no son marcas.
const NOT_BRANDS = new Set([
  "LED",
  "USB",
  "RGB",
  "HD",
  "UHD",
  "LCD",
  "GPS",
  "WIFI",
  "WI-FI",
  "PACK",
  "KIT",
  "SET",
  "XXL",
  "XL",
  "NUEVO",
  "NEW",
  "MINI",
  "PRO",
  "BARCELONA",
  "MADRID",
]);

/**
 * Marca del producto: la detectada por el catálogo (ver productBrand.js) o,
 * para productos sin ella, la primera
 * palabra del título cuando va en mayúsculas (así nombran las marcas los
 * fabricantes en Amazon: «WYBOT Robot de piscina…»).
 */
export function feedBrand(product) {
  if (product.brandName) return product.brandName;
  if (product.brand) return product.brand.name;
  const first = product.title.trim().split(/\s+/)[0] ?? "";
  const word = first.replace(/[®™]+$/, "");
  if (
    word.length >= 3 &&
    /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9&-]+$/.test(word) &&
    !NOT_BRANDS.has(word)
  ) {
    return word;
  }
  return null;
}
