import { formatNumber } from "../../lib/format";
import Link from "../ui/Link";
import { ArrowRightIcon, TrophyIcon } from "../ui/icons";
import ProductImage from "../product/ProductImage";
import { productPath } from "../../lib/route";

/** Cabecera de la portada: propuesta de valor, cifras y accesos principales. */
export default function Hero({ stats, showcase, onOpenProduct }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden rounded-2xl bg-slate-900 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-brand-500/25 blur-3xl"
      />
      <div className="relative grid items-center gap-8 px-5 py-7 sm:px-10 sm:py-12 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:px-14 lg:py-14">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-brand-200 uppercase ring-1 ring-white/15">
            Ofertas en todo el catálogo
          </p>
          <h1
            id="hero-title"
            className="mt-4 text-[1.75rem] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-5xl"
          >
            {stats.maxDiscount ? (
              <>
                Hasta un{" "}
                <span className="text-brand-400">{stats.maxDiscount} % más barato</span>{" "}
                que su precio original
              </>
            ) : (
              <>
                Todo más barato que su{" "}
                <span className="text-brand-400">precio original</span>
              </>
            )}
          </h1>
          <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-slate-300 sm:mt-4 sm:text-lg">
            Más de {formatNumber(Math.floor(stats.total / 100) * 100)} artículos de{" "}
            {stats.categories} categorías, todos por debajo de su precio original. Elige,
            escríbenos por WhatsApp y te lo reservamos.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
            <Link
              to={{ view: "top" }}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-base font-semibold text-white transition hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <TrophyIcon className="size-5" />
              Ver Productos Top
            </Link>
            <Link
              to={{ view: "all" }}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white/10 px-6 text-base font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Explorar el catálogo
              <ArrowRightIcon className="size-5" />
            </Link>
          </div>

          <dl className="mt-8 hidden max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6 sm:grid">
            <Stat label="Productos" value={formatNumber(stats.total)} />
            <Stat label="Categorías" value={stats.categories} />
            <Stat
              label="Ahorro medio"
              value={stats.avgDiscount ? `-${stats.avgDiscount} %` : "—"}
            />
          </dl>
        </div>

        {showcase.length >= 4 && (
          <ul className="hidden grid-cols-2 gap-3 lg:grid">
            {showcase.slice(0, 4).map((p, i) => (
              <li key={p.id} className={i % 2 ? "translate-y-6" : ""}>
                <a
                  href={productPath(p)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    onOpenProduct(p);
                  }}
                  className="group block w-full overflow-hidden rounded-xl bg-white p-4 text-left shadow-xl ring-1 ring-black/5 transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span className="relative block aspect-square">
                    <ProductImage
                      src={p.image}
                      alt=""
                      eager
                      className="size-full object-contain transition group-hover:scale-105"
                    />
                    {p.discount !== null && (
                      <span className="absolute top-0 left-0 rounded-md bg-red-600 px-1.5 py-0.5 text-xs font-bold text-white">
                        -{p.discount} %
                      </span>
                    )}
                  </span>
                  <span className="mt-2 line-clamp-1 text-sm font-medium text-slate-800">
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
    <div>
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{value}</dd>
    </div>
  );
}
