import FavoriteButton from "./FavoriteButton";
import Price from "./Price";
import ProductImage from "./ProductImage";

/**
 * Tarjeta de producto. Toda la tarjeta abre la ficha (el botón del título se
 * estira con un pseudo-elemento); el corazón queda por encima.
 */
export default function ProductCard({
  product,
  isFavorite,
  isTop = false,
  showCategory = true,
  href,
  onOpen,
  onToggleFavorite,
  headingLevel = 3,
}) {
  const {
    shortTitle,
    title,
    category,
    brandName,
    image,
    price,
    originalPrice,
    discount,
    stock,
  } = product;
  const Heading = `h${headingLevel}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-200 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5 has-[.card-link:focus-visible]:ring-2 has-[.card-link:focus-visible]:ring-brand-600 has-[.card-link:focus-visible]:ring-offset-2">
      {/* Fotos de producto sobre fondo blanco: se muestran completas, sin recortar. */}
      <div className="relative aspect-square overflow-hidden bg-white p-3 sm:p-5">
        <ProductImage
          src={image}
          alt=""
          className="size-full object-contain transition duration-300 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1 sm:top-3 sm:left-3">
          {discount !== null && (
            <span className="rounded-md bg-red-600 px-1.5 py-0.5 text-xs font-bold text-white tabular-nums sm:px-2">
              -{discount} %
            </span>
          )}
          {isTop && (
            <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[0.6875rem] font-semibold tracking-wide text-white uppercase sm:px-2">
              Top
            </span>
          )}
        </div>
      </div>

      <FavoriteButton
        title={shortTitle}
        isFavorite={isFavorite}
        onToggle={onToggleFavorite}
        className="absolute top-2 right-2 z-10 sm:top-3 sm:right-3"
      />

      <div className="flex flex-1 flex-col gap-2 border-t border-slate-100 p-3 sm:p-4">
        {/* Siempre ocupa su línea para que los títulos queden alineados. */}
        <p className="truncate text-[0.6875rem] font-medium tracking-wide text-slate-500 uppercase sm:text-xs">
          {brandName && <span className="font-bold text-slate-800">{brandName}</span>}
          {brandName && showCategory && " · "}
          {showCategory && category}
          {!brandName && !showCategory && "\u00a0"}
        </p>
        <Heading className="min-h-[2.5em] text-sm leading-snug font-medium text-slate-900 sm:text-[0.9375rem]">
          {/* Enlace real a la ficha (los buscadores lo siguen); el clic normal
              la abre encima de la página sin recargar. */}
          <a
            href={href}
            onClick={(e) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
                return;
              e.preventDefault();
              onOpen();
            }}
            title={title}
            className="card-link text-left group-hover:text-brand-700 after:absolute after:inset-0 after:content-[''] focus:outline-none"
          >
            <span className="line-clamp-2">{shortTitle}</span>
          </a>
        </Heading>
        <div className="mt-auto pt-1">
          <Price price={price} originalPrice={originalPrice} />
          {stock > 1 && (
            <p className="mt-1 text-xs font-medium text-emerald-700">{stock} unidades</p>
          )}
        </div>
      </div>
    </article>
  );
}
