import { productPath } from "../../lib/route";
import ProductCard from "./ProductCard";

const GRID =
  "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";
// Con la columna de filtros al lado queda menos ancho para las tarjetas.
const GRID_WITH_SIDEBAR =
  "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4";

/**
 * Rejilla de productos. `productProps` agrupa lo que necesitan todas las
 * tarjetas: favoritos, ids destacados y acciones.
 */
export default function ProductGrid({
  products,
  productProps,
  headingLevel,
  withSidebar = false,
}) {
  return (
    <ul className={withSidebar ? GRID_WITH_SIDEBAR : GRID}>
      {products.map((product) => (
        <li key={product.id}>
          <ConnectedCard
            product={product}
            productProps={productProps}
            headingLevel={headingLevel}
          />
        </li>
      ))}
    </ul>
  );
}

/** Tarjeta con el estado compartido (favorito, top) ya resuelto. */
export function ConnectedCard({ product, productProps, headingLevel }) {
  const { favoriteIds, topIds, showCategory, onOpen, onToggleFavorite } = productProps;
  return (
    <ProductCard
      product={product}
      showCategory={showCategory}
      isFavorite={favoriteIds.has(product.id)}
      isTop={topIds?.has(product.id)}
      headingLevel={headingLevel}
      href={productPath(product)}
      onOpen={() => onOpen(product)}
      onToggleFavorite={() => onToggleFavorite(product)}
    />
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="aspect-square animate-pulse bg-slate-100" />
      <div className="space-y-2.5 border-t border-slate-100 p-3 sm:p-4">
        <div className="h-2.5 w-1/3 animate-pulse rounded bg-slate-200" />
        <div className="h-3.5 w-5/6 animate-pulse rounded bg-slate-200" />
        <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 10 }) {
  return (
    <ul className={GRID} aria-busy="true" aria-label="Cargando productos">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <SkeletonCard />
        </li>
      ))}
    </ul>
  );
}

export function RailSkeleton({ count = 6 }) {
  return (
    <ul
      className="flex gap-3 overflow-hidden sm:gap-4"
      aria-busy="true"
      aria-label="Cargando"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="w-[44%] shrink-0 sm:w-[30%] md:w-[23%] lg:w-[18.5%]">
          <SkeletonCard />
        </li>
      ))}
    </ul>
  );
}
