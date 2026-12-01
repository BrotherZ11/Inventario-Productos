// Fotos de producto al tamaño justo.
//
// Las fotos de la hoja son de Amazon y llegan a 679–1500 px, pero en las
// tarjetas se ven a ~150–260 px. Amazon sirve cualquier tamaño cambiando el
// sufijo del nombre: «…/71IdA9isVAL._AC_SX679_.jpg» → «…/71IdA9isVAL._AC_SL300_.jpg»
// (SL = lado más largo). Una foto de tarjeta pasa de ~110 KB a ~25 KB.

const AMAZON_IMAGE =
  /^(https:\/\/m\.media-amazon\.com\/images\/I\/[^./]+)(?:\.[^/]*?)?\.(jpe?g|png|webp|gif)$/i;

/** URL de una foto de Amazon con su lado más largo a `px` píxeles. */
export function amazonImage(url, px) {
  const match = AMAZON_IMAGE.exec(url ?? "");
  return match ? `${match[1]}._AC_SL${px}_.${match[2]}` : url;
}

/**
 * Tamaños por uso (en píxeles reales para pantallas normales «1x» y de alta
 * densidad «2x»; los móviles de 3x usan la de 2x, que ya se ve nítida).
 */
const VARIANTS = {
  thumb: [100, 200], // sugerencias del buscador (44 px)
  card: [300, 500], // tarjetas, carruseles y categorías (150–260 px)
  large: [600, 1000], // ficha de producto (hasta 440 px)
};

/** `src` y `srcSet` de una foto de producto para el uso indicado. */
export function productImageSources(url, variant = "card") {
  const sizes = VARIANTS[variant];
  if (!sizes || !AMAZON_IMAGE.test(url ?? "")) return { src: url };
  const [x1, x2] = sizes;
  return {
    src: amazonImage(url, x1),
    srcSet: `${amazonImage(url, x1)} 1x, ${amazonImage(url, x2)} 2x`,
  };
}
