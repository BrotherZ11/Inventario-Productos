import { whatsappLink } from "../config";
import BrandList from "../components/home/BrandList";
import CategoryTiles from "../components/home/CategoryTiles";
import Hero from "../components/home/Hero";
import ProductRail from "../components/home/ProductRail";
import AdSlot from "../components/ui/AdSlot";
import { ErrorState } from "../components/ui/States";
import { ChatIcon, HeartIcon, TagIcon, WhatsAppIcon } from "../components/ui/icons";
import { button } from "../components/ui/styles";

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
        <div className="h-64 animate-pulse rounded-xl bg-ink-100 sm:h-[28rem]" />
      ) : (
        <Hero stats={stats} showcase={showcase} onOpenProduct={productProps.onOpen} />
      )}

      {/* En el móvil se omiten: la franja superior ya lo dice y así los
          productos aparecen antes. */}
      <ul className="mt-6 hidden grid-cols-3 divide-x divide-ink-200 border-y border-ink-200 py-6 sm:grid">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3.5 px-6 first:pl-0 last:pr-0">
            <Icon className="mt-0.5 size-5 shrink-0 text-ink-900" strokeWidth={1.75} />
            <span>
              <span className="block text-sm font-semibold text-ink-950">{title}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-ink-600">
                {text}
              </span>
            </span>
          </li>
        ))}
      </ul>

      {/* Orden pensado para vender (ver catalog/homeSections.js): primero lo
          que más atrae, después ayuda para orientarse, y lo nuevo y las marcas
          para quien sigue bajando. */}
      <ProductRail
        id="top"
        eyebrow="Selección"
        title="Productos Top"
        subtitle="Marcas conocidas y lo más buscado, con descuento"
        products={top}
        loading={loading}
        viewAllTo={{ view: "top" }}
        productProps={productProps}
      />

      <ProductRail
        id="budget"
        eyebrow="Pequeños precios"
        title="Por menos de 20 €"
        subtitle="Marcas conocidas a precio de capricho"
        products={budget}
        loading={loading}
        viewAllTo={{ view: "all", price: "0-20" }}
        productProps={productProps}
      />

      <CategoryTiles tiles={tiles} />

      <AdSlot />

      <ProductRail
        id="new"
        eyebrow="Recién llegado"
        title="Novedades"
        subtitle="Lo último que ha llegado a la tienda"
        products={latest}
        loading={loading}
        viewAllTo={{ view: "new" }}
        productProps={productProps}
      />

      <BrandList brands={brands} />

      <section
        aria-labelledby="help-title"
        className="mt-14 flex flex-col items-start gap-6 rounded-xl bg-ink-950 px-6 py-8 text-white sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-12"
      >
        <div className="max-w-xl">
          <h2
            id="help-title"
            className="text-xl font-semibold tracking-tight text-balance sm:text-[1.75rem]"
          >
            ¿Buscas algo concreto y no lo encuentras?
          </h2>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-300 sm:text-base">
            Escríbenos y te decimos si lo tenemos. Respondemos personalmente.
          </p>
        </div>
        <a
          href={whatsappLink("Hola, estoy buscando un producto: ")}
          target="_blank"
          rel="noopener noreferrer"
          className={`${button("whatsapp", "lg")} shrink-0 focus-visible:outline-white`}
        >
          <WhatsAppIcon />
          Preguntar por WhatsApp
        </a>
      </section>
    </>
  );
}
