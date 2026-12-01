import { GOOGLE_CLIENT_ID } from "../../config";
import SearchBox from "../catalog/SearchBox";
import { HeartIcon } from "../ui/icons";
import GoogleSignInButton from "./GoogleSignInButton";
import UserMenu from "./UserMenu";

export default function Header({
  searchQuery,
  onSearchChange,
  showFavorites,
  favoritesCount,
  onToggleFavorites,
  user,
  onLogin,
  onLogout,
  onGoHome,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/80 backdrop-blur-lg supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:flex-nowrap sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Ir al inicio"
          className="order-1 inline-flex shrink-0 items-center gap-2 rounded-lg p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <img src="/logo-productos.svg" alt="" className="size-8 sm:size-10" />
          <span className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Productos
          </span>
        </button>

        <div className="order-3 w-full sm:order-2 sm:mx-auto sm:max-w-xl sm:flex-1">
          <SearchBox value={searchQuery} onChange={onSearchChange} />
        </div>

        <nav
          aria-label="Acciones de usuario"
          className="order-2 ml-auto flex items-center gap-2 sm:order-3 sm:ml-0 sm:gap-3"
        >
          <button
            type="button"
            onClick={onToggleFavorites}
            aria-pressed={showFavorites}
            className={`relative inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              showFavorites
                ? "bg-red-50 text-red-600 ring-1 ring-red-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-red-500"
            }`}
          >
            <HeartIcon filled={showFavorites} className="size-5" />
            <span className="sr-only sm:not-sr-only">Mis favoritos</span>
            {favoritesCount > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs leading-5 font-semibold text-white tabular-nums">
                {favoritesCount}
              </span>
            )}
          </button>

          {(user || GOOGLE_CLIENT_ID) && (
            <div className="border-l border-slate-200 pl-2 sm:pl-3">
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
