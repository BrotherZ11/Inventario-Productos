import { useMemo, useState } from "react";
import { PRODUCTS_PER_PAGE, whatsappLink } from "../config";
import {
  VIEWS,
  findCategory,
  getPriceBand,
  paginate,
  selectListing,
} from "../catalog/catalog";
import { pluralize } from "../lib/format";
import { makeRoute } from "../lib/route";
import useNavigation from "../hooks/useNavigation";
import ActiveFilters from "../components/catalog/ActiveFilters";
import FilterPanel from "../components/catalog/FilterPanel";
import FilterSheet from "../components/catalog/FilterSheet";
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
  SlidersIcon,
  WhatsAppIcon,
} from "../components/ui/icons";

/**
 * Listado de productos: búsqueda, categoría o una de las vistas (Top,
 * Novedades, Todo, Favoritos), con filtros de marca, precio y categoría,
 * orden y paginación. En escritorio los filtros van en una columna lateral;
 * en el móvil, en un panel que se abre con el botón «Filtros».
 */
export default function CatalogPage({
  route,
  products,
  categories,
  brandNames,
  status,
  error,
  onRetry,
  favoriteIds,
  productProps,
}) {
  const { navigate } = useNavigation();
  const [filtersOpen, setFiltersOpen] = useState(false);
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
        brands: route.brands,
        favoriteIds,
      }),
    [
      products,
      view,
      category,
      route.q,
      route.sort,
      route.price,
      route.brands,
      favoriteIds,
    ],
  );

  const current = paginate(listing.items, route.page, PRODUCTS_PER_PAGE);

  // Cambios de filtro: sustituyen la entrada del historial y vuelven a la página 1.
  const refine = (changes) =>
    navigate({ ...route, ...changes, page: 1 }, { replace: true, scroll: false });

  const brandName = (slug) => brandNames.get(slug) ?? slug;
  const priceBand = getPriceBand(route.price);

  // Filtros aplicados (la categoría solo es un filtro dentro de una búsqueda).
  const active = [];
  if (isSearch && category) {
    active.push({ key: "cat", label: category, onRemove: () => refine({ cat: null }) });
  }
  for (const slug of route.brands) {
    active.push({
      key: `brand-${slug}`,
      label: brandName(slug),
      onRemove: () => refine({ brands: route.brands.filter((b) => b !== slug) }),
    });
  }
  if (priceBand) {
    active.push({
      key: "price",
      label: priceBand.label,
      onRemove: () => refine({ price: "" }),
    });
  }
  const clearFilters = () =>
    refine({ price: "", brands: [], ...(isSearch ? { cat: null } : {}) });

  const filters = {
    category: isSearch ? category : null,
    brands: route.brands,
    price: route.price,
  };

  // Página de una sola marca desde «Todo el catálogo» (p. ej. al pulsar la
  // marca en una ficha): se titula con la marca.
  const brandPage =
    !isSearch && !route.cat && view === "all" && route.brands.length === 1
      ? brandName(route.brands[0])
      : null;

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
  } else if (brandPage) {
    title = brandPage;
    subtitle = "Todos los productos de la marca";
  } else {
    title = VIEWS[view].label;
    subtitle = VIEWS[view].description;
  }

  const count = pluralize(listing.items.length, isSearch ? "resultado" : "producto");
  const ready = status === "success" && !unknownCategory;
  const showFilters = ready && (listing.items.length > 0 || active.length > 0);

  // En una categoría no hace falta repetirla en cada tarjeta, y en la vista
  // Top la etiqueta «Top» de cada tarjeta no aporta nada.
  const listProductProps = {
    ...productProps,
    showCategory: !category,
    topIds: view === "top" && !isSearch && !route.cat ? null : productProps.topIds,
  };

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
            productProps={listProductProps}
            headingLevel={2}
            withSidebar={showFilters}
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
    if (active.length > 0) {
      return (
        <EmptyState
          title="Ningún producto cumple estos filtros"
          description="Prueba a quitar alguno de los filtros para ver más productos."
          action={{ label: "Quitar filtros", onClick: clearFilters }}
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

  const breadcrumb = isSearch
    ? "Búsqueda"
    : (category ?? route.cat ?? brandPage ?? VIEWS[view].label);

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
          {brandPage && (
            <>
              <li aria-hidden="true">
                <ChevronRightIcon className="size-3.5" />
              </li>
              <li>
                <Link
                  to={{ view: "all" }}
                  className="rounded hover:text-slate-900 hover:underline focus-visible:outline-2"
                >
                  Todo el catálogo
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">
            <ChevronRightIcon className="size-3.5" />
          </li>
          <li aria-current="page" className="truncate text-slate-700">
            {breadcrumb}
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
          {ready && count}
          {subtitle && ready && " · "}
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

      {!showFilters ? (
        renderResults()
      ) : (
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
          <aside
            aria-label="Filtros"
            className="no-scrollbar hidden max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-4 lg:sticky lg:top-24 lg:block"
          >
            <FilterPanel
              facets={listing.facets}
              filters={filters}
              brandNames={brandNames}
              onChange={refine}
            />
          </aside>

          <div className="min-w-0">
            {/* Móvil: botón «Filtros» y orden; debajo, los filtros aplicados.
                Escritorio: filtros aplicados a la izquierda y orden a la derecha. */}
            <div className="mb-4 flex flex-wrap items-center gap-3 lg:flex-nowrap lg:items-start">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                aria-haspopup="dialog"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden"
              >
                <SlidersIcon className="size-4" />
                Filtros
                {active.length > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 text-xs leading-5 font-bold text-white tabular-nums">
                    {active.length}
                  </span>
                )}
              </button>
              <div className="order-last w-full empty:hidden lg:order-none lg:min-w-0 lg:flex-1 lg:pt-1">
                <ActiveFilters items={active} onClearAll={clearFilters} />
              </div>
              <div className="ml-auto shrink-0">
                <SortSelect
                  value={route.sort}
                  onChange={(sort) => refine({ sort })}
                  relevanceLabel={isSearch ? "Más relevantes" : "Recomendados"}
                />
              </div>
            </div>

            {renderResults()}
          </div>
        </div>
      )}

      {filtersOpen && (
        <FilterSheet
          facets={listing.facets}
          filters={filters}
          brandNames={brandNames}
          resultCount={listing.items.length}
          activeCount={active.length}
          onChange={refine}
          onClear={clearFilters}
          onClose={() => setFiltersOpen(false)}
        />
      )}
    </section>
  );
}
