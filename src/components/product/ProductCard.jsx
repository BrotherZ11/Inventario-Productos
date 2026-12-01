import FavoriteButton from "./FavoriteButton";
import { getDiscountPercent } from "../../lib/format";
import Price from "./Price";
import ProductImage from "./ProductImage";

export default function ProductCard({ product, isFavorite, onOpen, onToggleFavorite }) {
  const { title, category, image, price, originalPrice } = product;
  const discount = getDiscountPercent(price, originalPrice);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70 has-[h3_button:focus-visible]:ring-2 has-[h3_button:focus-visible]:ring-indigo-600 has-[h3_button:focus-visible]:ring-offset-2">
      <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
        <ProductImage
          src={image}
          alt=""
          className="size-full object-cover transition duration-500 group-hover:scale-105"
        />
        {discount && (
          <span className="absolute top-3 left-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            -{discount}%
          </span>
        )}
      </div>

      <FavoriteButton
        title={title}
        isFavorite={isFavorite}
        onToggle={onToggleFavorite}
        className="absolute top-3 right-3 z-10"
      />

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="mb-1 truncate text-xs font-semibold tracking-wide text-indigo-600 uppercase">
            {category}
          </p>
          <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-slate-900 sm:text-base">
            {/* El pseudo-elemento hace que toda la tarjeta sea clicable. */}
            <button
              type="button"
              onClick={onOpen}
              className="text-left group-hover:text-indigo-700 after:absolute after:inset-0 after:content-[''] focus:outline-none"
            >
              <span className="line-clamp-2">{title}</span>
            </button>
          </h3>
        </div>
        <Price price={price} originalPrice={originalPrice} />
      </div>
    </article>
  );
}
