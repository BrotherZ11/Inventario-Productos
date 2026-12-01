import { GOOGLE_CLIENT_ID, STORE_NAME, whatsappLink } from "../../config";
import Link from "../ui/Link";
import { ChatIcon, HeartIcon, TagIcon } from "../ui/icons";
import GoogleSignInButton from "./GoogleSignInButton";
import UserMenu from "./UserMenu";

/** Franja superior con la propuesta de la tienda. */
export function AnnouncementBar({ maxDiscount }) {
  return (
    <div className="bg-slate-900 text-white">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-6 px-4 text-xs sm:justify-between sm:px-6 sm:text-[0.8125rem] lg:px-8">
        <p className="flex min-w-0 items-center gap-2 truncate">
          <TagIcon className="size-4 shrink-0 text-brand-400" />
          <span className="truncate">
            <span className="sm:hidden">Todo rebajado</span>
            <span className="hidden sm:inline">
              Todo el catálogo por debajo de su precio original
            </span>
            {maxDiscount ? (
              <>
                {" · "}
                <strong className="font-semibold text-brand-300">
                  hasta -{maxDiscount} %
                </strong>
              </>
            ) : null}
          </span>
        </p>
        <a
          href={whatsappLink("Hola, tengo una consulta sobre la tienda.")}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden shrink-0 items-center gap-1.5 rounded text-slate-300 transition hover:text-white focus-visible:outline-2 sm:inline-flex"
        >
          <ChatIcon className="size-4" />
          ¿Dudas? Escríbenos por WhatsApp
        </a>
      </div>
    </div>
  );
}

export default function Header({ search, favoritesCount, user, onLogin, onLogout }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 px-4 py-2.5 sm:px-6 md:grid-cols-[auto_1fr_auto] md:gap-x-8 md:py-3 lg:px-8">
        <Link
          to={{}}
          aria-label={`${STORE_NAME}, ir al inicio`}
          className="inline-flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <img src="/logo-productos.svg" alt="" className="size-9 sm:size-10" />
          <span className="text-lg leading-none font-extrabold tracking-tight text-slate-900 sm:text-xl">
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
            className="relative inline-flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2"
          >
            <HeartIcon className="size-5" />
            <span className="hidden lg:inline">Favoritos</span>
            {favoritesCount > 0 && (
              <span className="absolute top-0.5 left-6 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-red-600 px-1 text-[0.6875rem] leading-[1.15rem] font-bold text-white tabular-nums lg:static">
                {favoritesCount}
              </span>
            )}
          </Link>

          {(user || GOOGLE_CLIENT_ID) && (
            <div className="flex items-center border-l border-slate-200 pl-1 sm:pl-2">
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
