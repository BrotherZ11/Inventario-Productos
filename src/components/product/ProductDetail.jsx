import { useEffect, useId, useRef } from "react";
import { whatsappLink } from "../../config";
import { buildProductShareUrl } from "../../lib/route";
import Link from "../ui/Link";
import Scroller from "../ui/Scroller";
import {
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  HeartIcon,
  TrophyIcon,
  WhatsAppIcon,
} from "../ui/icons";
import Price from "./Price";
import ProductImage from "./ProductImage";
import { ConnectedCard } from "./ProductGrid";
import ShareMenu from "./ShareMenu";

/**
 * Ficha de producto en un <dialog> modal nativo: el navegador gestiona el
 * foco, la tecla Escape y la inercia del resto de la página. En el móvil se
 * muestra como una hoja a pantalla casi completa.
 */
export default function ProductDetail({
  product,
  related,
  brandCount = 0,
  isFavorite,
  isTop,
  productProps,
  onToggleFavorite,
  onClose,
}) {
  const dialogRef = useRef(null);
  const scrollRef = useRef(null);
  const titleId = useId();
  const { id, title, shortTitle, category, image, price, originalPrice, stock } = product;

  useEffect(() => {
    const dialog = dialogRef.current;
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) dialog.showModal();
    // Foco en el propio diálogo (no en el primer botón) para que el lector de
    // pantalla anuncie el título y no aparezca un anillo de foco inesperado.
    dialog.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, []);

  // Al pasar a un producto relacionado, volver arriba de la ficha.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [id]);

  const shareUrl = buildProductShareUrl(product);
  const whatsappUrl = whatsappLink(
    `Hola, me interesa este producto: ${shortTitle}\n${shareUrl}`,
  );
  const showFullTitle = title !== shortTitle;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      tabIndex={-1}
      onCancel={(e) => {
        // Escape: dejamos que el estado de React controle el cierre.
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Un clic directamente sobre el <dialog> es un clic en el fondo.
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-full max-w-5xl overflow-hidden rounded-2xl bg-white p-0 text-slate-800 shadow-2xl outline-none backdrop:bg-slate-900/60 open:flex open:animate-slide-up open:flex-col max-sm:mb-0 max-sm:h-[94dvh] max-sm:max-h-[94dvh] max-sm:max-w-none max-sm:rounded-b-none sm:max-h-[90dvh]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5 sm:px-6">
        <Link
          to={{ cat: category }}
          className="truncate rounded text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline focus-visible:outline-2"
        >
          {category}
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ficha"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200 focus-visible:outline-2"
        >
          <CloseIcon className="size-5" />
        </button>
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="relative flex items-center justify-center bg-white p-4 sm:p-8 md:border-r md:border-slate-100">
            <div className="aspect-square w-full max-w-[min(100%,34dvh)] md:max-w-[440px]">
              <ProductImage
                src={image}
                alt={shortTitle}
                eager
                className="size-full object-contain"
              />
            </div>
            {product.discount !== null && (
              <span className="absolute top-4 left-4 rounded-md bg-red-600 px-2 py-1 text-sm font-bold text-white sm:top-6 sm:left-6">
                -{product.discount} %
              </span>
            )}
          </div>

          <div className="flex flex-col gap-5 p-5 sm:p-8">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {product.brandName &&
                  (brandCount > 1 ? (
                    <Link
                      to={{ view: "all", brands: [product.brandSlug] }}
                      title={`Ver los ${brandCount} productos de ${product.brandName}`}
                      className="rounded-md border border-slate-200 px-2 py-0.5 text-xs font-bold tracking-wide text-slate-800 uppercase transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2"
                    >
                      {product.brandName}
                    </Link>
                  ) : (
                    <span className="rounded-md border border-slate-200 px-2 py-0.5 text-xs font-bold tracking-wide text-slate-800 uppercase">
                      {product.brandName}
                    </span>
                  ))}
                {isTop && (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2 py-1 text-xs font-semibold text-white">
                    <TrophyIcon className="size-3.5 text-brand-300" />
                    Producto Top
                  </span>
                )}
              </div>
              <h2
                id={titleId}
                className="text-xl leading-snug font-bold text-balance text-slate-900 sm:text-2xl"
              >
                {shortTitle}
              </h2>
              <div className="mt-4">
                <Price
                  price={price}
                  originalPrice={originalPrice}
                  size="lg"
                  showSavings
                />
              </div>
              {product.discount !== null && (
                <p className="mt-2 text-xs text-slate-500">
                  Precio tachado: precio de referencia en tiendas online.{" "}
                  <Link
                    to={{ legal: "condiciones" }}
                    className="underline underline-offset-2"
                  >
                    Más información
                  </Link>
                </p>
              )}
              <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <CheckIcon className="size-4" />
                {stock > 1 ? `Disponible · ${stock} unidades` : "Disponible"}
              </p>
              {brandCount > 1 && (
                <Link
                  to={{ view: "all", brands: [product.brandSlug] }}
                  className="mt-2 inline-flex items-center gap-1 rounded text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline focus-visible:outline-2"
                >
                  Ver los {brandCount} productos de {product.brandName}
                  <ChevronRightIcon className="size-4" />
                </Link>
              )}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row md:flex-col lg:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 text-base font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] sm:flex-1 md:flex-none lg:flex-1"
              >
                <WhatsAppIcon />
                Pedir por WhatsApp
              </a>
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-pressed={isFavorite}
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-lg border px-5 text-base font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isFavorite
                    ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                <HeartIcon filled={isFavorite} className="size-5" />
                {isFavorite ? "Guardado" : "Guardar"}
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              Escríbenos por WhatsApp para reservarlo o preguntarnos lo que necesites: te
              respondemos personalmente.
            </p>

            {showFullTitle && (
              <section
                aria-labelledby={`${titleId}-desc`}
                className="border-t border-slate-100 pt-5"
              >
                <h3
                  id={`${titleId}-desc`}
                  className="text-sm font-semibold text-slate-900"
                >
                  Descripción
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{title}</p>
              </section>
            )}

            <div className="border-t border-slate-100 pt-5">
              <ShareMenu title={shortTitle} url={shareUrl} />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section
            aria-labelledby={`${titleId}-related`}
            className="border-t border-slate-100 bg-slate-50 px-4 py-6 sm:px-8"
          >
            <h3
              id={`${titleId}-related`}
              className="mb-4 text-base font-semibold text-slate-900"
            >
              También te puede interesar
            </h3>
            <Scroller as="ul" className="-mx-4 gap-3 px-4 pb-1 sm:-mx-0.5 sm:px-0.5">
              {related.map((p) => (
                <li
                  key={p.id}
                  className="w-[42%] shrink-0 snap-start sm:w-[28%] md:w-[22%] lg:w-[18%]"
                >
                  <ConnectedCard
                    product={p}
                    productProps={productProps}
                    headingLevel={4}
                  />
                </li>
              ))}
            </Scroller>
          </section>
        )}
      </div>
    </dialog>
  );
}
