import { ConnectedCard, RailSkeleton } from "../product/ProductGrid";
import Link from "../ui/Link";
import Scroller from "../ui/Scroller";
import { ArrowRightIcon } from "../ui/icons";

/**
 * Sección de la portada con un carrusel de productos y enlace a "Ver todos".
 */
export default function ProductRail({
  id,
  title,
  subtitle,
  icon: Icon,
  products,
  loading,
  viewAllTo,
  viewAllLabel = "Ver todos",
  productProps,
}) {
  if (!loading && products.length === 0) return null;
  const headingId = `${id}-title`;

  return (
    <section aria-labelledby={headingId} className="mt-12 sm:mt-16">
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
        <div className="min-w-0">
          <h2
            id={headingId}
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            {Icon && <Icon className="size-6 shrink-0 text-brand-600" />}
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
        </div>
        {viewAllTo && (
          <Link
            to={viewAllTo}
            className="inline-flex shrink-0 items-center gap-1 rounded text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {viewAllLabel}
            <ArrowRightIcon className="size-4" />
          </Link>
        )}
      </div>

      {loading ? (
        <RailSkeleton />
      ) : (
        <Scroller as="ul" className="-mx-4 gap-2.5 px-4 pb-1 sm:mx-0 sm:gap-4 sm:px-0.5">
          {products.map((p) => (
            <li
              key={p.id}
              className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18.5%]"
            >
              <ConnectedCard product={p} productProps={productProps} />
            </li>
          ))}
        </Scroller>
      )}
    </section>
  );
}
