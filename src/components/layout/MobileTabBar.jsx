import Link from "../ui/Link";
import { GridIcon, HeartIcon, HomeIcon, TrophyIcon } from "../ui/icons";

// La pestaña activa se marca con una línea arriba, además del color.
const itemClass = (active) =>
  `relative flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[0.6875rem] transition focus-visible:outline-2 focus-visible:-outline-offset-2 before:absolute before:inset-x-6 before:top-0 before:h-0.5 before:rounded-b ${
    active
      ? "font-semibold text-ink-950 before:bg-ink-950"
      : "font-medium text-ink-500 before:bg-transparent"
  }`;

/** Barra de navegación inferior para móvil (oculta en pantallas medianas). */
export default function MobileTabBar({ active, favoritesCount, onOpenCategories }) {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white/95 pb-safe backdrop-blur supports-[backdrop-filter]:bg-white/90 md:hidden"
    >
      <div className="mx-auto flex h-16 max-w-md items-stretch">
        <Link
          to={{}}
          aria-current={active === "home" ? "page" : undefined}
          className={itemClass(active === "home")}
        >
          <HomeIcon
            className="size-[1.375rem]"
            strokeWidth={active === "home" ? 2 : 1.5}
          />
          Inicio
        </Link>
        <button
          type="button"
          onClick={onOpenCategories}
          aria-haspopup="dialog"
          className={itemClass(active === "categories")}
        >
          <GridIcon
            className="size-[1.375rem]"
            strokeWidth={active === "categories" ? 2 : 1.5}
          />
          Categorías
        </button>
        <Link
          to={{ view: "top" }}
          aria-current={active === "top" ? "page" : undefined}
          className={itemClass(active === "top")}
        >
          <TrophyIcon
            className="size-[1.375rem]"
            strokeWidth={active === "top" ? 2 : 1.5}
          />
          Top
        </Link>
        <Link
          to={{ view: "favorites" }}
          aria-current={active === "favorites" ? "page" : undefined}
          aria-label={`Favoritos${favoritesCount ? ` (${favoritesCount})` : ""}`}
          className={itemClass(active === "favorites")}
        >
          <span className="relative">
            <HeartIcon
              className="size-[1.375rem]"
              filled={active === "favorites"}
              strokeWidth={active === "favorites" ? 2 : 1.5}
            />
            {favoritesCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 inline-flex min-w-[1.1rem] items-center justify-center rounded-full bg-brand-600 px-1 text-[0.625rem] leading-[1.1rem] font-bold text-white tabular-nums">
                {favoritesCount}
              </span>
            )}
          </span>
          Favoritos
        </Link>
      </div>
    </nav>
  );
}
