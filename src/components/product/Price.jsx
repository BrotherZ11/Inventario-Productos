import { formatPrice, getDiscountPercent } from "../../lib/format";

const SIZES = {
  sm: {
    price: "text-base font-semibold sm:text-[1.0625rem]",
    original: "text-xs sm:text-[0.8125rem]",
    fallback: "text-sm",
  },
  lg: {
    price: "text-3xl font-semibold sm:text-[2.5rem]",
    original: "text-base sm:text-lg",
    fallback: "text-xl",
  },
};

/**
 * Precio con el original tachado. Con `showSavings` añade debajo el ahorro
 * («Ahorras 47,99 € · −25 %»), pensado para la ficha del producto.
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
      <span className={`${styles.fallback} font-medium text-ink-600`}>
        Consultar precio
      </span>
    );
  }

  const amounts = (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`${styles.price} tracking-tight text-ink-950 tabular-nums`}>
        {formatted}
      </span>
      {discount !== null && (
        <s className={`${styles.original} text-ink-500 tabular-nums decoration-ink-400`}>
          <span className="sr-only">Precio original: </span>
          {formatPrice(originalPrice)}
        </s>
      )}
    </span>
  );

  if (!showSavings || discount === null) return amounts;

  return (
    <span className="flex flex-col gap-2.5">
      {amounts}
      <span className="inline-flex w-fit items-center gap-2 rounded-sm bg-brand-50 px-2.5 py-1 text-sm font-semibold text-brand-700">
        Ahorras {formatPrice(originalPrice - price)}
        <span aria-hidden="true" className="h-3.5 w-px bg-brand-200" />
        <span className="tabular-nums">−{discount} %</span>
      </span>
    </span>
  );
}
