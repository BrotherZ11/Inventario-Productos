import { useMemo } from "react";
import { PRODUCTS_PER_PAGE, whatsappLink } from "../config";
import {
  PRICE_BANDS,
  VIEWS,
  findCategory,
  getPriceBand,
  paginate,
  selectListing,
} from "../catalog/catalog";
import { pluralize } from "../lib/format";
import { makeRoute } from "../lib/route";
import useNavigation from "../hooks/useNavigation";
import FilterChips from "../components/catalog/FilterChips";
import Pagination from "../components/catalog/Pagination";
import SortSelect from "../components/catalog/SortSelect";
import ProductGrid, { ProductGridSkeleton } from "../components/product/ProductGrid";
import AdSlot from "../components/ui/AdSlot";
import Link from "../components/ui/Link";
import { EmptyState, ErrorState } from "../components/ui/States";
import {
  ChevronRightIcon,
  HeartIcon,
  SearchIcon,
  WhatsAppIcon,
} from "../components/ui/icons";

/**
 * Listado de productos: búsqueda, categoría o una de las vistas (Top,
 * Novedades, Todo, Favoritos), con filtros de precio, orden y paginación.
 */
export default function CatalogPage({
  route,
  products,
  categories,
  status,
  error,
  onRetry,
  favoriteIds,
  productProps,
}) {
  const { navigate } = useNavigation();
  const isSearch = Boolean(route.q);
  const category = findCategory(categories, route.cat);
  const unknownCategory = Boolean(route.cat) && !category && status === "success";
  const view = route.view ?? "all";

  const listing = useMemo(
    () =>
      selectListing({
        products,
        view,
        category,
        query: route.q,
        sort: route.sort,
        price: route.price,
        favoriteIds,
      }),
    [products, view, category, route.q, route.sort, route.price, favoriteIds],
  );

  const current = paginate(listing.items, route.page, PRODUCTS_PER_PAGE);

  // Cambios de filtro: sustituyen la entrada del historial y vuelven a la página 1.
  const refine = (changes) =>
    navigate({ ...route, ...changes, page: 1 }, { replace: true, scroll: false });

  let title;
  let subtitle = null;
  if (isSearch) {
    title = (
      <>
        Resultados para <span className="text-brand-700">«{route.q}»</span>
      </>
    );
  } else if (category) {
    title = category;
  } else if (route.cat) {
    title = route.cat;
  } else {
    title = VIEWS[view].label;
    subtitle = VIEWS[view].description;
  }

  const count = isSearch
    ? pluralize(listing.items.length, "resultado")
    : pluralize(listing.items.length, "producto");

  const priceBand = getPriceBand(route.price);

  function renderResults() {
    if (status === "loading") return <ProductGridSkeleton />;
    if (status === "error")
      return <ErrorState message={error?.message} onRetry={onRetry} />;

    if (unknownCategory) {
      return (
        <EmptyState
          title="Esta categoría no existe"
          description="Puede que haya cambiado de nombre. Echa un vistazo al resto de la tienda."
          action={{
            label: "Ver todo el catálogo",
            onClick: () => navigate(makeRoute({ view: "all" })),
          }}
        />
      );
    }

    if (listing.items.length > 0) {
      return (
        <>
          <ProductGrid
            products={current.items}
            productProps={productProps}
            headingLevel={2}
          />
          <AdSlot className="mb-0" />
          <Pagination
            page={current.page}
            totalPages={current.totalPages}
            onPageChange={(page) => navigate({ ...route, page })}
          />
        </>
      );
    }

    // Sin resultados: proponer la salida más útil según el motivo.
    if (priceBand || (isSearch && category)) {
      return (
        <EmptyState
          title="Ningún producto cumple estos filtros"
          description={`No hay productos ${priceBand ? `de ${priceBand.label.toLowerCase()}` : ""}${isSearch && category ? ` en ${category}` : ""}.`}
          action={{
            label: "Quitar filtros",
            onClick: () => refine({ price: "", ...(isSearch ? { cat: null } : {}) }),
          }}
        />
      );
    }

    if (isSearch) {
      return (
        <EmptyState
          icon={SearchIcon}
          title={`No hemos encontrado «${route.q}»`}
          description="Revisa la ortografía o prueba con una palabra más general (por ejemplo «auriculares» en lugar del modelo exacto)."
        >
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
            <a
              href={whatsappLink(`Hola, ¿tenéis "${route.q}"?`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <WhatsAppIcon className="size-4" />
              Preguntar si lo tenemos
            </a>
            <Link
              to={{ view: "top" }}
              className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Ver Productos Top
            </Link>
          </div>
          <div className="mt-8 w-full max-w-xl">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              O explora una categoría
            </p>
            <ul className="mt-3 flex flex-wrap justify-center gap-2">
              {categories.map((c) => (
                <li key={c.name}>
                  <Link
                    to={{ cat: c.name }}
                    className="inline-flex h-9 items-center rounded-full border border-slate-200 bg-white px-3.5 text-sm text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </EmptyState>
      );
    }

    if (view === "favorites") {
      return (
        <EmptyState
          icon={HeartIcon}
          title="Aún no tienes favoritos"
          description="Pulsa el corazón de cualquier producto para guardarlo aquí y encontrarlo fácilmente."
          action={{
            label: "Ver Productos Top",
            onClick: () => navigate(makeRoute({ view: "top" })),
          }}
        />
      );
    }

    return (
      <EmptyState
        title="No hay productos en esta sección"
        description="Vuelve pronto: el catálogo se actualiza a menudo."
        action={{
          label: "Ver todo el catálogo",
          onClick: () => navigate(makeRoute({ view: "all" })),
        }}
      />
    );
  }

  const facetOptions = listing.facets.map((c) => ({
    value: c.name,
    label: c.name,
    count: c.count,
  }));

  return (
    <section aria-labelledby="results-heading" className="pt-2">
      <nav aria-label="Ruta de navegación" className="mb-2">
        <ol className="flex items-center gap-1 text-sm text-slate-500">
          <li>
            <Link
              to={{}}
              className="rounded hover:text-slate-900 hover:underline focus-visible:outline-2"
            >
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRightIcon className="size-3.5" />
          </li>
          <li aria-current="page" className="truncate text-slate-700">
            {isSearch ? "Búsqueda" : (category ?? route.cat ?? VIEWS[view].label)}
          </li>
        </ol>
      </nav>

      <div className="mb-5 flex flex-col gap-1">
        <h1
          id="results-heading"
          className="text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl"
        >
          {title}
        </h1>
        <p className="text-sm text-slate-600" aria-live="polite">
          {status === "success" && !unknownCategory && count}
          {subtitle && status === "success" && " · "}
          {subtitle}
        </p>
      </div>

      {listing.correctedQuery && (
        <p className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          No hay resultados exactos para «{route.q}». Mostrando resultados para{" "}
          <Link
            to={{ q: listing.correctedQuery }}
            className="font-semibold underline underline-offset-2"
          >
            «{listing.correctedQuery}»
          </Link>
          .
        </p>
      )}

      {listing.partial && (
        <p className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Ningún producto contiene todas las palabras de «{route.q}». Te mostramos los que
          más se parecen.
        </p>
      )}

      {/* Filtros y orden solo si hay algo que filtrar (o un filtro que quitar). */}
      {status === "success" &&
        !unknownCategory &&
        (listing.items.length > 0 || route.price || (isSearch && category)) && (
          <div className="mb-6 flex flex-col gap-3">
            {isSearch && facetOptions.length > 1 && (
              <FilterChips
                label="Filtrar por categoría"
                title="Categoría"
                options={facetOptions}
                value={category ?? ""}
                onChange={(cat) => refine({ cat: cat || null })}
              />
            )}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <FilterChips
                label="Filtrar por precio"
                title="Precio"
                options={PRICE_BANDS}
                value={route.price}
                onChange={(price) => refine({ price })}
              />
              <div className="shrink-0">
                <SortSelect
                  value={route.sort}
                  onChange={(sort) => refine({ sort })}
                  relevanceLabel={isSearch ? "Más relevantes" : "Recomendados"}
                />
              </div>
            </div>
          </div>
        )}

      {renderResults()}
    </section>
  );
}
