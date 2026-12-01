import { formatPrice, getDiscountPercent } from "../../lib/format";

const SIZES = {
  sm: { price: "text-lg", original: "text-xs", fallback: "text-sm" },
  lg: { price: "text-3xl sm:text-4xl", original: "text-lg", fallback: "text-xl" },
};

export default function Price({ price, originalPrice, size = "sm" }) {
  const styles = SIZES[size];
  const formatted = formatPrice(price);
  const showOriginal = getDiscountPercent(price, originalPrice) !== null;

  if (!formatted) {
    return (
      <span className={`${styles.fallback} font-medium text-slate-500`}>
        Consultar precio
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span
        className={`${styles.price} font-bold tracking-tight ${size === "lg" ? "text-indigo-600" : "text-slate-900"}`}
      >
        {formatted}
      </span>
      {showOriginal && (
        <s className={`${styles.original} text-slate-400`}>
          <span className="sr-only">Antes </span>
          {formatPrice(originalPrice)}
        </s>
      )}
    </span>
  );
}
