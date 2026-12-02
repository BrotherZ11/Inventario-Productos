import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { RAIL_SIZE, STORE_NAME } from "./config";
import {
  findCategory,
  findProduct,
  getCategories,
  getRelatedProducts,
} from "./catalog/catalog";
import { getHomeSections } from "./catalog/homeSections";
import { getBrands } from "./catalog/productBrand";
import { normalizeText, slugify } from "./lib/format";
import { buildUrl, makeRoute, productPath, siteOrigin } from "./lib/route";
import { getPageMeta } from "./seo/meta";
import useDocumentMeta from "./seo/useDocumentMeta";
import useAuth from "./hooks/useAuth";
import useFavorites from "./hooks/useFavorites";
import useLocalStorage from "./hooks/useLocalStorage";
import { NavigationContext } from "./hooks/useNavigation";
import useProducts from "./hooks/useProducts";
import useRoute from "./hooks/useRoute";
import CategoryNav from "./components/catalog/CategoryNav";
import CategorySheet from "./components/catalog/CategorySheet";
import SearchBox from "./components/catalog/SearchBox";
import Footer from "./components/layout/Footer";
import Header, { AnnouncementBar } from "./components/layout/Header";
import MobileTabBar from "./components/layout/MobileTabBar";
import ProductDetail from "./components/product/ProductDetail";
import { AlertIcon, CloseIcon } from "./components/ui/icons";
import CatalogPage from "./pages/CatalogPage";
import HomePage from "./pages/HomePage";
import LegalPage from "./pages/LegalPage";
import NotFoundPage from "./pages/NotFoundPage";

// Página interna (/difundir): se descarga solo al abrirla.
const PromoPage = lazy(() => import("./pages/PromoPage"));

const NO_RECENT = [];
const MAX_RECENT = 6;

export default function App() {
  const { products, status, error, reload } = useProducts();
  const { user, login, logout } = useAuth();
  const { favoriteIds: storedFavorites, toggleFavorite } = useFavorites(user);
  const { route, navigate, openProduct, closeProduct, replaceUrl } = useRoute();
  const [recentSearches, setRecentSearches] = useLocalStorage(
    "recent_searches",
    NO_RECENT,
  );
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const categories = useMemo(() => getCategories(products), [products]);
  const brands = useMemo(() => getBrands(products), [products]);
  const brandNames = useMemo(
    () => new Map(brands.map((b) => [b.slug, b.name])),
    [brands],
  );

  // Favoritos resueltos a ids de producto actuales (incluye filas agrupadas).
  const favoriteIds = useMemo(() => {
    const ids = new Set();
    for (const p of products) {
      if (storedFavorites.has(p.id) || p.aliases.some((a) => storedFavorites.has(a))) {
        ids.add(p.id);
      }
    }
    return ids;
  }, [products, storedFavorites]);

  // Selecciones de la portada (se calculan una vez por carga del catálogo).
  const home = useMemo(
    () => getHomeSections(products, categories, brands, RAIL_SIZE),
    [products, categories, brands],
  );

  const selectedProduct = findProduct(products, route.product);
  const missingProduct =
    Boolean(route.product) && status === "success" && !selectedProduct;
  const related = useMemo(
    () => (selectedProduct ? getRelatedProducts(products, selectedProduct, 10) : []),
    [products, selectedProduct],
  );

  // Enlaces antiguos sin el nombre del producto: se completa la URL.
  useEffect(() => {
    if (selectedProduct && window.history.state?.productEntry !== true) {
      replaceUrl(productPath(selectedProduct));
    }
  }, [selectedProduct, replaceUrl]);

  const openProductItem = (product) =>
    openProduct(product.id, slugify(product.shortTitle));

  const productProps = {
    favoriteIds,
    topIds: home.topIds,
    onOpen: openProductItem,
    onToggleFavorite: (product) => toggleFavorite(product.id, product.aliases),
  };

  const isHome =
    !route.q &&
    !route.cat &&
    !route.view &&
    !route.legal &&
    !route.promo &&
    !route.notFound;
  const category = findCategory(categories, route.cat);
  const navActive = route.q ? null : (category ?? route.view);
  const tabActive = isHome
    ? "home"
    : route.view === "top" || route.view === "favorites"
      ? route.view
      : route.q || route.legal || route.promo || route.notFound
        ? null
        : "categories";

  // Título, descripción, canónica y datos estructurados de la página actual.
  useDocumentMeta(
    getPageMeta({
      route,
      product: selectedProduct,
      category,
      origin: siteOrigin(),
      storeName: STORE_NAME,
      maxDiscount: home.sections.stats.maxDiscount,
      productMissing: missingProduct,
    }),
  );

  function renderPage() {
    if (route.legal) return <LegalPage page={route.legal} />;
    if (route.promo) {
      return (
        <Suspense fallback={null}>
          <PromoPage products={products} status={status} error={error} onRetry={reload} />
        </Suspense>
      );
    }
    if (route.notFound) return <NotFoundPage />;
    if (isHome) {
      return (
        <HomePage
          status={status}
          error={error}
          onRetry={reload}
          sections={home.sections}
          productProps={productProps}
        />
      );
    }
    return (
      <CatalogPage
        route={route}
        products={products}
        categories={categories}
        brandNames={brandNames}
        status={status}
        error={error}
        onRetry={reload}
        favoriteIds={favoriteIds}
        productProps={productProps}
      />
    );
  }

  function handleSearch(q) {
    setRecentSearches((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      const key = normalizeText(q);
      return [q, ...list.filter((x) => normalizeText(x) !== key)].slice(0, MAX_RECENT);
    });
    navigate(makeRoute({ q }));
  }

  const navigation = { navigate, openProduct: openProductItem };

  return (
    <NavigationContext.Provider value={navigation}>
      <div className="flex min-h-dvh flex-col pb-tabbar md:pb-0">
        <a
          href="#contenido"
          className="sr-only z-50 rounded-md bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Saltar al contenido
        </a>
        <AnnouncementBar maxDiscount={home.sections.stats.maxDiscount} />
        <Header
          favoritesCount={favoriteIds.size}
          user={user}
          onLogin={login}
          onLogout={logout}
          search={
            <SearchBox
              value={route.q}
              resetKey={buildUrl({ ...route, product: null })}
              products={products}
              categories={categories}
              brands={brands}
              recentSearches={Array.isArray(recentSearches) ? recentSearches : NO_RECENT}
              onSearch={handleSearch}
              onOpenProduct={openProductItem}
              onSelectCategory={(cat) => navigate(makeRoute({ cat }))}
              onSelectBrand={(slug) =>
                navigate(makeRoute({ view: "all", brands: [slug] }))
              }
              onClearRecent={() => setRecentSearches(null)}
            />
          }
        />
        <CategoryNav categories={categories} active={navActive} />

        <main
          id="contenido"
          className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8"
        >
          {missingProduct && (
            <div
              role="status"
              className="mb-4 flex items-start gap-3 rounded-md border border-ink-200 bg-ink-50 px-4 py-3 text-sm text-ink-800"
            >
              <AlertIcon className="mt-0.5 size-4 shrink-0" />
              <p className="flex-1">
                El producto que buscabas ya no está disponible. Echa un vistazo a otros
                productos parecidos de la tienda.
              </p>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    { ...route, product: null, productSlug: undefined },
                    { replace: true, scroll: false },
                  )
                }
                aria-label="Cerrar aviso"
                className="-m-1 inline-flex size-7 items-center justify-center rounded hover:bg-ink-200"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
          )}

          {renderPage()}
        </main>

        <Footer categories={categories} />

        <MobileTabBar
          active={categoriesOpen ? "categories" : tabActive}
          favoritesCount={favoriteIds.size}
          onOpenCategories={() => setCategoriesOpen(true)}
        />
      </div>

      {categoriesOpen && (
        <CategorySheet
          categories={categories}
          total={products.length}
          active={navActive}
          onClose={() => setCategoriesOpen(false)}
        />
      )}

      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          related={related}
          brandCount={
            selectedProduct.brandSlug
              ? (brands.find((b) => b.slug === selectedProduct.brandSlug)?.count ?? 0)
              : 0
          }
          isFavorite={favoriteIds.has(selectedProduct.id)}
          isTop={home.topIds.has(selectedProduct.id)}
          productProps={productProps}
          onToggleFavorite={() =>
            toggleFavorite(selectedProduct.id, selectedProduct.aliases)
          }
          onClose={closeProduct}
        />
      )}
    </NavigationContext.Provider>
  );
}
