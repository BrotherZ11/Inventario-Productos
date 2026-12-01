import { useEffect, useMemo, useState } from "react";
import { RAIL_SIZE, STORE_NAME } from "./config";
import {
  TOP_LIST_SIZE,
  filterByPrice,
  findCategory,
  findProduct,
  getCategories,
  getLatest,
  getRelatedProducts,
  getStoreStats,
  sortByAppeal,
} from "./catalog/catalog";
import { getBrands } from "./catalog/productBrand";
import { getTopProducts } from "./catalog/ranking";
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
  const home = useMemo(() => {
    const topList = getTopProducts(products, TOP_LIST_SIZE, {
      perCategory: 6,
      perBrand: 2,
    });
    const top = getTopProducts(topList, RAIL_SIZE, {
      perCategory: 2,
      brandAcrossCategories: true,
    });
    const inTopRail = new Set(top.map((p) => p.id));
    const withImage = (list) => list.filter((p) => p.image && p.price != null);
    const tiles = categories.map((c) => ({
      ...c,
      image: sortByAppeal(products.filter((p) => p.category === c.name && p.image))[0]
        ?.image,
    }));

    return {
      topIds: new Set(topList.map((p) => p.id)),
      sections: {
        stats: getStoreStats(products),
        top,
        // Escaparate del hero: cuatro productos destacados de categorías distintas.
        showcase: getTopProducts(
          topList.filter((p) => !inTopRail.has(p.id)),
          4,
          { perCategory: 1 },
        ),
        latest: withImage(getLatest(products, RAIL_SIZE * 2)).slice(0, RAIL_SIZE),
        budget: withImage(sortByAppeal(filterByPrice(products, "0-20"))).slice(
          0,
          RAIL_SIZE,
        ),
        tiles,
        brands: getFeaturedBrands(products, brands),
      },
    };
  }, [products, categories, brands]);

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

  const isHome = !route.q && !route.cat && !route.view && !route.legal && !route.notFound;
  const category = findCategory(categories, route.cat);
  const navActive = route.q ? null : (category ?? route.view);
  const tabActive = isHome
    ? "home"
    : route.view === "top" || route.view === "favorites"
      ? route.view
      : route.q || route.legal || route.notFound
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
          className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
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

        <main
          id="contenido"
          className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8"
        >
          <CategoryNav categories={categories} active={navActive} />

          {missingProduct && (
            <div
              role="status"
              className="mb-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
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
                className="-m-1 inline-flex size-7 items-center justify-center rounded hover:bg-amber-100"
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

/**
 * Marcas para la portada: primero las que conoce todo el mundo (LEGO, Bosch…,
 * ver brands.js), después las reconocidas en su sector y luego las que tienen
 * más productos (al menos 3).
 */
function getFeaturedBrands(products, brands, count = 20) {
  const tier = new Map();
  for (const p of products) {
    // Solo si la marca conocida es la del propio producto (no «Kit de BIC
    // con licencia del FC Barcelona»).
    if (!p.brand || p.brandSlug !== slugify(p.brand.name)) continue;
    const t = p.brand.mega ? 0 : p.brand.tier;
    tier.set(p.brandSlug, Math.min(tier.get(p.brandSlug) ?? 3, t));
  }
  return brands
    .map((b, i) => ({ ...b, rank: (tier.get(b.slug) ?? 3) * 10_000 + i }))
    .filter((b) => tier.has(b.slug) || b.count >= 3)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, count)
    .map(({ slug, name, count: n }) => ({ slug, name, count: n }));
}
