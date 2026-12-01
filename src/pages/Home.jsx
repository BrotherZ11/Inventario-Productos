import { useDeferredValue, useMemo, useRef, useState } from "react";
import { NEW_ARRIVALS_COUNT, PRODUCTS_PER_PAGE } from "../config";
import {
  CATEGORY_ALL,
  CATEGORY_NEW,
  getCategories,
  paginate,
  selectVisibleProducts,
} from "../catalog/catalog";
import useAuth from "../hooks/useAuth";
import useFavorites from "../hooks/useFavorites";
import useProducts from "../hooks/useProducts";
import useSelectedProduct from "../hooks/useSelectedProduct";
import Header from "../components/layout/Header";
import CategoryNav from "../components/catalog/CategoryNav";
import Pagination from "../components/catalog/Pagination";
import SortSelect from "../components/catalog/SortSelect";
import ProductGrid, { ProductGridSkeleton } from "../components/product/ProductGrid";
import ProductDetail from "../components/product/ProductDetail";
import { EmptyState, ErrorState } from "../components/ui/States";

export default function Home() {
  const { products, status, error, reload } = useProducts();
  const { user, login, logout } = useAuth();
  const { favoriteIds, toggleFavorite } = useFavorites(user);
  const { selectedId, openProduct, closeProduct } = useSelectedProduct();

  const [category, setCategory] = useState(CATEGORY_NEW);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const [page, setPage] = useState(1);

  // La búsqueda se filtra con prioridad baja para que escribir sea fluido.
  const deferredQuery = useDeferredValue(query);
  const resultsRef = useRef(null);

  const favoriteProducts = useMemo(
    () => products.filter((p) => favoriteIds.has(p.id)),
    [products, favoriteIds],
  );

  const categories = useMemo(
    () => getCategories(showFavorites ? favoriteProducts : products),
    [showFavorites, favoriteProducts, products],
  );

  const visibleProducts = useMemo(
    () =>
      selectVisibleProducts({
        products,
        category,
        query: deferredQuery,
        sort,
        favoriteIds: showFavorites ? favoriteIds : null,
        latestCount: NEW_ARRIVALS_COUNT,
      }),
    [products, category, deferredQuery, sort, showFavorites, favoriteIds],
  );

  const current = paginate(visibleProducts, page, PRODUCTS_PER_PAGE);
  const selectedProduct = selectedId ? products.find((p) => p.id === selectedId) : null;

  const isSearching = deferredQuery.trim() !== "";
  const heading = isSearching
    ? `Resultados para «${deferredQuery.trim()}»`
    : category === CATEGORY_ALL
      ? "Todos los productos"
      : category;

  // ---- Acciones -------------------------------------------------------

  function handleSearchChange(value) {
    setQuery(value);
    setPage(1);
  }

  function handleCategorySelect(next) {
    setCategory(next);
    setQuery("");
    setPage(1);
  }

  function handleSortChange(next) {
    setSort(next);
    setPage(1);
  }

  function handleToggleFavorites() {
    setShowFavorites((v) => !v);
    setCategory(CATEGORY_ALL);
    setQuery("");
    setPage(1);
  }

  function handleGoHome() {
    setShowFavorites(false);
    setCategory(CATEGORY_NEW);
    setQuery("");
    setSort("");
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePageChange(next) {
    setPage(next);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    resultsRef.current?.focus({ preventScroll: true });
  }

  // ---- Render ---------------------------------------------------------

  function renderResults() {
    if (status === "loading") return <ProductGridSkeleton />;
    if (status === "error") {
      return <ErrorState message={error?.message} onRetry={reload} />;
    }

    if (visibleProducts.length === 0) {
      if (isSearching) {
        return (
          <EmptyState
            title={`Sin resultados para «${deferredQuery.trim()}»`}
            description="Prueba con otras palabras o revisa la ortografía."
            action={{ label: "Limpiar búsqueda", onClick: () => handleSearchChange("") }}
          />
        );
      }
      if (showFavorites && favoriteIds.size === 0) {
        return (
          <EmptyState
            title="Aún no tienes favoritos"
            description="Pulsa el corazón de cualquier producto para guardarlo aquí."
            action={{ label: "Ver productos", onClick: handleToggleFavorites }}
          />
        );
      }
      return (
        <EmptyState
          title="No hay productos en esta categoría"
          description="Prueba con otra categoría o quita los filtros."
          action={
            category !== CATEGORY_ALL
              ? { label: "Ver todos", onClick: () => handleCategorySelect(CATEGORY_ALL) }
              : undefined
          }
        />
      );
    }

    return (
      <>
        <ProductGrid
          products={current.items}
          favoriteIds={favoriteIds}
          onOpen={openProduct}
          onToggleFavorite={toggleFavorite}
        />
        <Pagination
          page={current.page}
          totalPages={current.totalPages}
          onPageChange={handlePageChange}
        />
      </>
    );
  }

  return (
    <div className="min-h-dvh">
      <Header
        searchQuery={query}
        onSearchChange={handleSearchChange}
        showFavorites={showFavorites}
        favoritesCount={favoriteProducts.length}
        onToggleFavorites={handleToggleFavorites}
        user={user}
        onLogin={login}
        onLogout={logout}
        onGoHome={handleGoHome}
      />

      <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <CategoryNav
          categories={categories}
          selected={category}
          onSelect={handleCategorySelect}
        />

        <section aria-labelledby="results-heading" className="mt-2">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div
              ref={resultsRef}
              tabIndex={-1}
              className="scroll-mt-40 focus:outline-none sm:scroll-mt-28"
            >
              {showFavorites && (
                <p className="text-xs font-semibold tracking-wide text-red-500 uppercase">
                  Mis favoritos
                </p>
              )}
              <h1
                id="results-heading"
                className="text-2xl font-bold tracking-tight text-slate-900"
              >
                {heading}
              </h1>
              {status === "success" && (
                <p className="mt-0.5 text-sm text-slate-500" aria-live="polite">
                  {visibleProducts.length === 1
                    ? "1 producto"
                    : `${visibleProducts.length} productos`}
                </p>
              )}
            </div>
            <SortSelect value={sort} onChange={handleSortChange} />
          </div>

          {renderResults()}
        </section>
      </main>

      {selectedProduct && (
        <ProductDetail
          key={selectedProduct.id}
          product={selectedProduct}
          isFavorite={favoriteIds.has(selectedProduct.id)}
          onToggleFavorite={() => toggleFavorite(selectedProduct.id)}
          onClose={closeProduct}
        />
      )}
    </div>
  );
}
