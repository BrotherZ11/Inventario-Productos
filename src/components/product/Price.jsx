import { formatPrice, getDiscountPercent } from "../../lib/format";

const SIZES = {
  sm: {
    price: "text-base sm:text-lg",
    original: "text-xs sm:text-sm",
    fallback: "text-sm",
  },
  lg: {
    price: "text-3xl sm:text-4xl",
    original: "text-base sm:text-lg",
    fallback: "text-xl",
  },
};

/**
 * Precio con el original tachado. Con `showSavings` añade debajo el ahorro
 * ("Ahorras 47,99 € · -25 %"), pensado para la ficha del producto.
 */
export default function Price({
  price,
  originalPrice,
  size = "sm",
  showSavings = false,
}) {
  const styles = SIZES[size];
  const formatted = formatPrice(price);
  const discount = getDiscountPercent(price, originalPrice);

  if (!formatted) {
    return (
      <span className={`${styles.fallback} font-semibold text-slate-600`}>
        Consultar precio
      </span>
    );
  }

  const amounts = (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span
        className={`${styles.price} font-bold tracking-tight tabular-nums ${discount !== null ? "text-red-700" : "text-slate-900"}`}
      >
        {formatted}
      </span>
      {discount !== null && (
        <s className={`${styles.original} text-slate-500 tabular-nums`}>
          <span className="sr-only">Precio original: </span>
          {formatPrice(originalPrice)}
        </s>
      )}
    </span>
  );

  if (!showSavings || discount === null) return amounts;

  return (
    <span className="flex flex-col gap-2">
      {amounts}
      <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200/70">
        Ahorras {formatPrice(originalPrice - price)}
        <span className="font-medium text-emerald-700">· -{discount} %</span>
      </span>
    </span>
  );
}
