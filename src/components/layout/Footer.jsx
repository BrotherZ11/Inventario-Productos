import { STORE_NAME, whatsappLink } from "../../config";
import { LEGAL_PAGES } from "../../lib/route";
import Link from "../ui/Link";
import { WhatsAppIcon } from "../ui/icons";
import { button } from "../ui/styles";

export default function Footer({ categories }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 bg-ink-950 text-ink-300 sm:mt-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.1fr_2fr] lg:px-8 lg:py-16">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            {/* El logo es negro: se invierte para el fondo oscuro. */}
            <img src="/logo-productos.svg" alt="" className="size-10 invert" />
            <span className="text-lg font-semibold tracking-tight text-white">
              {STORE_NAME}
            </span>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-ink-400">
            Productos de marca nuevos y precintados, más baratos que en Amazon. Pago con
            Bizum y entrega en mano o envío. Si tienes cualquier duda, escríbenos y te
            respondemos personalmente.
          </p>
          <a
            href={whatsappLink("Hola, tengo una consulta sobre la tienda.")}
            target="_blank"
            rel="noopener noreferrer"
            className={`${button("whatsapp", "md")} mt-6 focus-visible:outline-white`}
          >
            <WhatsAppIcon className="size-4" />
            Contactar por WhatsApp
          </a>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          <FooterColumn title="Tienda">
            <FooterLink to={{ view: "top" }}>Productos Top</FooterLink>
            <FooterLink to={{ view: "new" }}>Novedades</FooterLink>
            <FooterLink to={{ view: "all", price: "0-20" }}>Hasta 20 €</FooterLink>
            <FooterLink to={{ view: "all" }}>Todo el catálogo</FooterLink>
            <FooterLink to={{ view: "favorites" }}>Mis favoritos</FooterLink>
          </FooterColumn>
          <FooterColumn title="Categorías" className="sm:col-span-2">
            <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {categories.map((c) => (
                <FooterLink key={c.name} to={{ cat: c.name }}>
                  {c.name}
                </FooterLink>
              ))}
            </div>
          </FooterColumn>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-ink-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {year} {STORE_NAME}. Precios en euros. Las imágenes son orientativas. Las
            marcas pertenecen a sus respectivos propietarios.
          </p>
          <nav aria-label="Información legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
              {Object.entries(LEGAL_PAGES).map(([key, label]) => (
                <li key={key}>
                  <Link
                    to={{ legal: key }}
                    className="rounded transition hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children, className = "" }) {
  return (
    <div className={className}>
      <h2 className="text-xs font-semibold tracking-[0.14em] text-white uppercase">
        {title}
      </h2>
      <div className="mt-5 flex flex-col gap-2.5">{children}</div>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="w-fit rounded text-sm text-ink-400 transition hover:text-white focus-visible:outline-2 focus-visible:outline-white"
    >
      {children}
    </Link>
  );
}
