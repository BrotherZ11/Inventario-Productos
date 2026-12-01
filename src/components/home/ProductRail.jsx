import { ConnectedCard, RailSkeleton } from "../product/ProductGrid";
import Scroller from "../ui/Scroller";
import SectionHeading from "../ui/SectionHeading";

/**
 * Sección de la portada con un carrusel de productos y enlace a «Ver todo».
 */
export default function ProductRail({
  id,
  eyebrow,
  title,
  subtitle,
  products,
  loading,
  viewAllTo,
  viewAllLabel,
  productProps,
}) {
  if (!loading && products.length === 0) return null;
  const headingId = `${id}-title`;

  return (
    <section aria-labelledby={headingId} className="mt-12 sm:mt-20">
      <SectionHeading
        id={headingId}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        viewAllTo={viewAllTo}
        viewAllLabel={viewAllLabel}
      />

      {loading ? (
        <RailSkeleton />
      ) : (
        <Scroller as="ul" className="-mx-4 gap-3 px-4 pb-1 sm:mx-0 sm:gap-5 sm:px-0.5">
          {products.map((p) => (
            <li
              key={p.id}
              className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18.4%]"
            >
              <ConnectedCard product={p} productProps={productProps} />
            </li>
          ))}
        </Scroller>
      )}
    </section>
  );
}
