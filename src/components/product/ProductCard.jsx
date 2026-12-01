import FavoriteButton from "./FavoriteButton";
import Price from "./Price";
import ProductImage from "./ProductImage";

/**
 * Tarjeta de producto. Toda la tarjeta abre la ficha (el enlace del título se
 * estira con un pseudo-elemento); el corazón queda por encima.
 *
 * Las fotos de Amazon tienen fondo blanco: con `mix-blend-multiply` sobre el
 * panel gris claro, el blanco se funde y todas las fotos quedan uniformes.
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
    sold,
  } = product;
  const Heading = `h${headingLevel}`;

  return (
    <article className="group relative flex h-full flex-col rounded-lg has-[.card-link:focus-visible]:outline-2 has-[.card-link:focus-visible]:outline-offset-4 has-[.card-link:focus-visible]:outline-ink-900">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-ink-100">
        <ProductImage
          src={image}
          alt=""
          className={`size-full object-contain p-[9%] mix-blend-multiply transition duration-500 ease-out group-hover:scale-[1.05] ${
            sold ? "opacity-50 grayscale" : ""
          }`}
        />
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1 sm:top-2.5 sm:left-2.5">
          {sold && (
            <span className="rounded-sm bg-ink-950 px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-[0.12em] text-white uppercase">
              Vendido
            </span>
          )}
          {!sold && discount !== null && (
            <span className="rounded-sm bg-brand-600 px-1.5 py-0.5 text-xs font-semibold text-white tabular-nums">
              −{discount} %
            </span>
          )}
          {!sold && isTop && (
            <span className="rounded-sm bg-white px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-[0.12em] text-ink-900 uppercase">
              Top
            </span>
          )}
        </div>
      </div>

      <FavoriteButton
        title={shortTitle}
        isFavorite={isFavorite}
        onToggle={onToggleFavorite}
        className="absolute top-2 right-2 z-10 sm:top-2.5 sm:right-2.5"
      />

      <div className="flex flex-1 flex-col px-0.5 pt-3">
        {/* Siempre ocupa su línea para que los títulos queden alineados. */}
        <p className="truncate text-[0.6875rem] font-medium tracking-[0.08em] text-ink-500 uppercase">
          {brandName && <span className="font-semibold text-ink-900">{brandName}</span>}
          {brandName && showCategory && <span aria-hidden="true"> · </span>}
          {showCategory && category}
          {!brandName && !showCategory && " "}
        </p>
        <Heading
          className={`mt-1 min-h-[2.5em] text-sm leading-snug sm:text-[0.9375rem] ${
            sold ? "text-ink-500" : "text-ink-800"
          }`}
        >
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
            className="card-link decoration-ink-400 underline-offset-2 group-hover:underline after:absolute after:inset-0 after:content-[''] focus:outline-none"
          >
            <span className="line-clamp-2">{shortTitle}</span>
          </a>
        </Heading>
        <div className="mt-auto pt-2">
          {sold ? (
            <p className="text-sm font-semibold text-ink-500">Vendido</p>
          ) : (
            <Price price={price} originalPrice={originalPrice} />
          )}
          {!sold && stock > 1 && (
            <p className="mt-0.5 text-xs text-ink-500">{stock} unidades disponibles</p>
          )}
        </div>
      </div>
    </article>
  );
}
