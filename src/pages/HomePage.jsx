import { whatsappLink } from "../config";
import CategoryTiles from "../components/home/CategoryTiles";
import Hero from "../components/home/Hero";
import ProductRail from "../components/home/ProductRail";
import AdSlot from "../components/ui/AdSlot";
import { ErrorState } from "../components/ui/States";
import {
  ChatIcon,
  HeartIcon,
  SparklesIcon,
  TagIcon,
  TrophyIcon,
  WhatsAppIcon,
} from "../components/ui/icons";

const BENEFITS = [
  {
    icon: TagIcon,
    title: "Siempre rebajado",
    text: "Cada producto cuesta menos que su precio original.",
  },
  {
    icon: ChatIcon,
    title: "Trato directo",
    text: "Pregunta o reserva por WhatsApp y te respondemos en persona.",
  },
  {
    icon: HeartIcon,
    title: "Guarda tus favoritos",
    text: "Marca lo que te guste y compártelo con un enlace.",
  },
];

/** Portada de la tienda. */
export default function HomePage({ status, error, onRetry, sections, productProps }) {
  if (status === "error") {
    return (
      <div className="mt-6">
        <ErrorState message={error?.message} onRetry={onRetry} />
      </div>
    );
  }

  const loading = status === "loading";
  const { stats, top, showcase, latest, budget, tiles } = sections;

  return (
    <>
      {loading ? (
        <div className="mt-2 h-[22rem] animate-pulse rounded-2xl bg-slate-200 sm:h-[26rem]" />
      ) : (
        <div className="mt-2">
          <Hero stats={stats} showcase={showcase} onOpenProduct={productProps.onOpen} />
        </div>
      )}

      <ul className="mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-4">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3 text-center sm:flex-row sm:items-start sm:gap-3 sm:p-4 sm:text-left"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 sm:size-10">
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block text-xs leading-tight font-semibold text-slate-900 sm:text-sm">
                {title}
              </span>
              <span className="mt-0.5 hidden text-sm text-slate-600 sm:block">
                {text}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <ProductRail
        id="top"
        title="Productos Top"
        subtitle="Marcas conocidas y lo más buscado, con descuento"
        icon={TrophyIcon}
        products={top}
        loading={loading}
        viewAllTo={{ view: "top" }}
        productProps={productProps}
      />

      <CategoryTiles tiles={tiles} />

      <AdSlot />

      <ProductRail
        id="new"
        title="Novedades"
        subtitle="Lo último que ha llegado a la tienda"
        icon={SparklesIcon}
        products={latest}
        loading={loading}
        viewAllTo={{ view: "new" }}
        viewAllLabel="Ver novedades"
        productProps={productProps}
      />

      <ProductRail
        id="budget"
        title="Por menos de 20 €"
        subtitle="Detalles y caprichos a muy buen precio"
        icon={TagIcon}
        products={budget}
        loading={loading}
        viewAllTo={{ view: "all", price: "0-20" }}
        productProps={productProps}
      />

      <section
        aria-labelledby="help-title"
        className="mt-12 flex flex-col items-start gap-5 rounded-2xl border border-green-200 bg-green-50 p-6 sm:mt-16 sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div>
          <h2 id="help-title" className="text-lg font-bold text-slate-900 sm:text-xl">
            ¿Buscas algo concreto y no lo encuentras?
          </h2>
          <p className="mt-1 text-sm text-slate-700 sm:text-base">
            Escríbenos y te decimos si lo tenemos.
          </p>
        </div>
        <a
          href={whatsappLink("Hola, estoy buscando un producto: ")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-lg bg-green-600 px-6 text-base font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <WhatsAppIcon />
          Preguntar por WhatsApp
        </a>
      </section>
    </>
  );
}
