import { GOOGLE_CLIENT_ID, STORE_NAME, whatsappLink } from "../../config";
import Link from "../ui/Link";
import { ChatIcon, HeartIcon } from "../ui/icons";
import GoogleSignInButton from "./GoogleSignInButton";
import UserMenu from "./UserMenu";

/** Franja superior con la propuesta de la tienda. */
export function AnnouncementBar({ maxDiscount }) {
  return (
    <div className="bg-ink-950 text-ink-200">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-6 px-4 text-xs sm:justify-between sm:px-6 lg:px-8">
        <p className="truncate">
          <span className="sm:hidden">Todo el catálogo rebajado</span>
          <span className="hidden sm:inline">
            Todo el catálogo por debajo de su precio original
          </span>
          {maxDiscount ? (
            <>
              <span aria-hidden="true" className="mx-2 text-ink-600">
                |
              </span>
              <strong className="font-semibold text-white">Hasta −{maxDiscount} %</strong>
            </>
          ) : null}
        </p>
        <a
          href={whatsappLink("Hola, tengo una consulta sobre la tienda.")}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden shrink-0 items-center gap-1.5 rounded transition hover:text-white focus-visible:outline-2 focus-visible:outline-white sm:inline-flex"
        >
          <ChatIcon className="size-3.5" />
          Atención por WhatsApp
        </a>
      </div>
    </div>
  );
}

export default function Header({ search, favoritesCount, user, onLogin, onLogout }) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 px-4 py-2.5 sm:px-6 md:grid-cols-[auto_1fr_auto] md:gap-x-10 md:py-3.5 lg:px-8">
        <Link
          to={{}}
          aria-label={`${STORE_NAME}, ir al inicio`}
          className="inline-flex w-fit items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <img src="/logo-productos.svg" alt="" className="size-9 sm:size-10" />
          <span className="text-[1.0625rem] leading-none font-semibold tracking-tight text-ink-950 sm:text-lg">
            {STORE_NAME}
          </span>
        </Link>

        <div className="col-span-2 row-start-2 md:col-span-1 md:row-start-auto md:max-w-2xl">
          {search}
        </div>

        <nav
          aria-label="Tu cuenta"
          className="flex items-center justify-end gap-1 sm:gap-2"
        >
          <Link
            to={{ view: "favorites" }}
            aria-label={`Mis favoritos${favoritesCount ? ` (${favoritesCount})` : ""}`}
            className="relative inline-flex h-10 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-ink-800 transition hover:bg-ink-100 hover:text-ink-950 focus-visible:outline-2"
          >
            <HeartIcon className="size-5" strokeWidth={1.75} />
            <span className="hidden lg:inline">Favoritos</span>
            {favoritesCount > 0 && (
              <span className="absolute top-1 left-6 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-brand-600 px-1 text-[0.6875rem] leading-[1.15rem] font-semibold text-white tabular-nums lg:static">
                {favoritesCount}
              </span>
            )}
          </Link>

          {(user || GOOGLE_CLIENT_ID) && (
            <div className="flex items-center border-l border-ink-200 pl-1 sm:pl-2">
              {user ? (
                <UserMenu user={user} onLogout={onLogout} />
              ) : (
                <GoogleSignInButton clientId={GOOGLE_CLIENT_ID} onLogin={onLogin} />
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
