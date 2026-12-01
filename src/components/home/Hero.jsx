import { formatNumber } from "../../lib/format";
import { productPath } from "../../lib/route";
import ProductImage from "../product/ProductImage";
import Link from "../ui/Link";
import { ArrowRightIcon } from "../ui/icons";
import { button } from "../ui/styles";

/** Cabecera de la portada: propuesta de valor, cifras y accesos principales. */
export default function Hero({ stats, showcase, onOpenProduct }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="overflow-hidden rounded-xl bg-ink-100"
    >
      <div className="grid items-center lg:grid-cols-[1.1fr_1fr]">
        <div className="px-5 py-7 sm:px-12 sm:py-14 lg:py-16 lg:pr-6 lg:pl-14">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand-600 uppercase">
            Outlet online
          </p>
          <h1
            id="hero-title"
            className="mt-3 text-[1.875rem] leading-[1.05] font-semibold tracking-[-0.025em] text-balance text-ink-950 sm:mt-4 sm:text-5xl lg:text-[3.5rem]"
          >
            {stats.maxDiscount ? (
              <>
                Hasta un{" "}
                <span className="whitespace-nowrap text-brand-600">
                  {stats.maxDiscount} %
                </span>{" "}
                más barato que en Amazon
              </>
            ) : (
              <>Más barato que en Amazon</>
            )}
          </h1>
          <p className="mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-ink-600 sm:mt-5 sm:text-lg">
            Más de {formatNumber(Math.floor(stats.total / 100) * 100)} productos de marca,
            nuevos y precintados.
            <span className="hidden sm:inline">
              {" "}
              Pago con Bizum y entrega en mano o envío.
            </span>
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:gap-3">
            <Link to={{ view: "top" }} className={button("primary", "lg")}>
              <span className="sm:hidden">Productos Top</span>
              <span className="hidden sm:inline">Ver Productos Top</span>
            </Link>
            <Link to={{ view: "all" }} className={button("secondary", "lg")}>
              <span className="sm:hidden">Ver todo</span>
              <span className="hidden sm:inline">Explorar el catálogo</span>
              <ArrowRightIcon className="size-[1.125rem]" />
            </Link>
          </div>

          <dl className="mt-10 hidden max-w-md grid-cols-3 divide-x divide-ink-300/70 border-t border-ink-300/70 pt-6 sm:grid">
            <Stat label="Productos" value={formatNumber(stats.total)} />
            <Stat label="Categorías" value={stats.categories} />
            <Stat
              label="Ahorro medio"
              value={stats.avgDiscount ? `−${stats.avgDiscount} %` : "—"}
            />
          </dl>
        </div>

        {showcase.length >= 4 && (
          <ul className="hidden grid-cols-2 gap-3 py-10 pr-14 pl-6 lg:grid">
            {showcase.slice(0, 4).map((p, i) => (
              <li key={p.id} className={i % 2 ? "translate-y-5" : "-translate-y-5"}>
                <a
                  href={productPath(p)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    onOpenProduct(p);
                  }}
                  className="group block overflow-hidden rounded-lg bg-white p-4 shadow-[0_1px_2px_rgb(16_15_14/0.06),0_8px_24px_-12px_rgb(16_15_14/0.18)] transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span className="relative block aspect-square">
                    <ProductImage
                      src={p.image}
                      alt=""
                      eager
                      className="size-full object-contain transition duration-500 group-hover:scale-105"
                    />
                    {p.discount !== null && (
                      <span className="absolute top-0 left-0 rounded-sm bg-brand-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                        −{p.discount} %
                      </span>
                    )}
                  </span>
                  <span className="mt-3 block truncate text-[0.6875rem] font-semibold tracking-[0.08em] text-ink-500 uppercase">
                    {p.brandName ?? p.category}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-sm text-ink-900">
                    {p.shortTitle}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="px-5 first:pl-0">
      <dt className="text-xs text-ink-500">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-tight text-ink-950 tabular-nums">
        {value}
      </dd>
    </div>
  );
}
