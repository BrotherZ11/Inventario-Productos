import Link from "../ui/Link";
import SectionHeading from "../ui/SectionHeading";

/**
 * «Compra por marca»: directorio de las marcas con más presencia, en una
 * rejilla de celdas con el nombre de la marca como si fuera su logotipo.
 */
export default function BrandList({ brands }) {
  if (brands.length < 4) return null;

  return (
    <section aria-labelledby="brands-title" className="mt-12 sm:mt-20">
      <SectionHeading
        id="brands-title"
        title="Compra por marca"
        subtitle="Marcas conocidas y las que más productos tienen en la tienda"
        viewAllTo={{ view: "all" }}
        viewAllLabel="Todas las marcas"
      />
      {/* Rejilla con bordes de 1 px compartidos entre celdas. */}
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-ink-200 bg-ink-200 sm:grid-cols-4 lg:grid-cols-5">
        {brands.map((b, i) => (
          // En el móvil, solo las 12 primeras para no alargar la portada.
          <li key={b.slug} className={`bg-white ${i >= 12 ? "hidden sm:block" : ""}`}>
            <Link
              to={{ view: "all", brands: [b.slug] }}
              className="group flex h-full flex-col items-center justify-center px-3 py-5 text-center transition hover:bg-ink-50 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:py-7"
            >
              <span className="max-w-full truncate text-[0.9375rem] font-semibold tracking-[0.06em] text-ink-900 uppercase sm:text-base">
                {b.name}
              </span>
              <span className="mt-1 text-xs text-ink-500 tabular-nums">
                {b.count === 1 ? "1 producto" : `${b.count} productos`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
