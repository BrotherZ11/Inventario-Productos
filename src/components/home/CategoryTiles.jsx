import ProductImage from "../product/ProductImage";
import Link from "../ui/Link";
import SectionHeading from "../ui/SectionHeading";

/** Rejilla «Compra por categoría» con una foto representativa de cada una. */
export default function CategoryTiles({ tiles }) {
  if (!tiles.length) return null;

  return (
    <section aria-labelledby="categories-title" className="mt-12 sm:mt-20">
      <SectionHeading
        id="categories-title"
        title="Compra por categoría"
        subtitle={`${tiles.length} categorías con descuento`}
      />
      {/* En el móvil, dos filas que se deslizan en horizontal (18 categorías en
          rejilla ocuparían más de una pantalla); desde tableta, rejilla. */}
      <ul className="-mx-4 no-scrollbar grid snap-x scroll-px-4 auto-cols-[29%] grid-flow-col grid-rows-2 gap-x-3 gap-y-5 overflow-x-auto px-4 sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-4 sm:grid-rows-none sm:gap-x-5 sm:gap-y-7 sm:overflow-visible sm:px-0 md:grid-cols-6">
        {tiles.map(({ name, count, image }) => (
          <li key={name} className="snap-start">
            <Link
              to={{ cat: name }}
              className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span className="block aspect-square overflow-hidden rounded-lg bg-ink-100">
                <ProductImage
                  src={image}
                  alt=""
                  className="size-full object-contain p-[14%] mix-blend-multiply transition duration-500 group-hover:scale-105"
                />
              </span>
              <span className="mt-2.5 block truncate text-[0.8125rem] font-semibold text-ink-900 decoration-ink-400 underline-offset-2 group-hover:underline sm:text-sm">
                {name}
              </span>
              <span className="block text-xs text-ink-500 tabular-nums">
                {count} productos
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
