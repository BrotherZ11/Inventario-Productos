import Link from "../ui/Link";
import { ArrowRightIcon } from "../ui/icons";

/** «Compra por marca»: accesos directos a las marcas con más presencia. */
export default function BrandList({ brands }) {
  if (brands.length < 4) return null;

  return (
    <section aria-labelledby="brands-title" className="mt-12 sm:mt-16">
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
        <div>
          <h2
            id="brands-title"
            className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Compra por marca
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Marcas conocidas y las que más productos tienen en la tienda
          </p>
        </div>
        <Link
          to={{ view: "all" }}
          className="inline-flex shrink-0 items-center gap-1 rounded text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Todas
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
      <ul className="flex flex-wrap gap-2">
        {brands.map((b) => (
          <li key={b.slug}>
            <Link
              to={{ view: "all", brands: [b.slug] }}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {b.name}
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {b.count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
