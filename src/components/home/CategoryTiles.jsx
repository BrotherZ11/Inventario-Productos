import ProductImage from "../product/ProductImage";
import Link from "../ui/Link";

/** Rejilla "Compra por categoría" con una foto representativa de cada una. */
export default function CategoryTiles({ tiles }) {
  if (!tiles.length) return null;

  return (
    <section aria-labelledby="categories-title" className="mt-12 sm:mt-16">
      <h2
        id="categories-title"
        className="mb-4 text-xl font-bold tracking-tight text-slate-900 sm:mb-5 sm:text-2xl"
      >
        Compra por categoría
      </h2>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
        {tiles.map(({ name, count, image }) => (
          <li key={name}>
            <Link
              to={{ cat: name }}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span className="block aspect-[4/3] overflow-hidden bg-white p-3">
                <ProductImage
                  src={image}
                  alt=""
                  className="size-full object-contain transition duration-300 group-hover:scale-105"
                />
              </span>
              <span className="flex items-baseline justify-between gap-2 border-t border-slate-100 px-3 py-2.5">
                <span className="truncate text-sm font-semibold text-slate-900">
                  {name}
                </span>
                <span className="text-xs text-slate-500 tabular-nums">{count}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
