import { whatsappLink } from "../config";
import BrandList from "../components/home/BrandList";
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
  const { stats, top, showcase, latest, budget, tiles, brands } = sections;

  return (
    <>
      {loading ? (
        <div className="mt-2 h-56 animate-pulse rounded-2xl bg-slate-200 sm:h-[26rem]" />
      ) : (
        <div className="mt-2">
          <Hero stats={stats} showcase={showcase} onOpenProduct={productProps.onOpen} />
        </div>
      )}

      {/* En el móvil se omiten: la franja superior ya lo dice y así los
          productos aparecen antes. */}
      <ul className="mt-4 hidden grid-cols-3 gap-4 sm:grid">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block text-sm leading-tight font-semibold text-slate-900">
                {title}
              </span>
              <span className="mt-0.5 block text-sm text-slate-600">{text}</span>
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

      <BrandList brands={brands} />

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
