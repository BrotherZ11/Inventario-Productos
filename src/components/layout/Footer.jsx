import { STORE_NAME, whatsappLink } from "../../config";
import { LEGAL_PAGES } from "../../lib/route";
import Link from "../ui/Link";
import { WhatsAppIcon } from "../ui/icons";

export default function Footer({ categories }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.2fr_2fr] lg:px-8">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <img src="/logo-productos.svg" alt="" className="size-10" />
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {STORE_NAME}
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Productos con descuento sobre su precio original. Si tienes cualquier duda
            sobre un artículo, escríbenos y te respondemos personalmente.
          </p>
          <a
            href={whatsappLink("Hola, tengo una consulta sobre la tienda.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <WhatsAppIcon className="size-4" />
            Contactar por WhatsApp
          </a>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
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
      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {year} {STORE_NAME}. Precios en euros. Las imágenes son orientativas. Las
            marcas pertenecen a sus respectivos propietarios.
          </p>
          <nav aria-label="Información legal">
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
              {Object.entries(LEGAL_PAGES).map(([key, label]) => (
                <li key={key}>
                  <Link
                    to={{ legal: key }}
                    className="rounded hover:text-slate-900 hover:underline"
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
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 flex flex-col gap-2.5">{children}</div>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="w-fit rounded text-sm text-slate-600 transition hover:text-slate-900 hover:underline focus-visible:outline-2"
    >
      {children}
    </Link>
  );
}
