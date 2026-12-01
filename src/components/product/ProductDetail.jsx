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
  PackageIcon,
  TrophyIcon,
  TruckIcon,
  WalletIcon,
  WhatsAppIcon,
} from "../ui/icons";
import Price from "./Price";
import ProductImage from "./ProductImage";
import { ConnectedCard } from "./ProductGrid";
import ShareMenu from "./ShareMenu";
import { button, iconButton, textLink } from "../ui/styles";

/** Condiciones de compra que se muestran en cada ficha (ver «Condiciones de venta»). */
const PURCHASE_INFO = [
  {
    icon: PackageIcon,
    title: "Nuevo y precintado",
    text: "Sin abrir, en su caja original.",
  },
  {
    icon: WalletIcon,
    title: "Pago con Bizum",
    text: "Solo cuando confirmamos el pedido por WhatsApp.",
  },
  {
    icon: TruckIcon,
    title: "Entrega en mano o envío",
    text: "Preferimos entregarlo en mano; si no, te lo enviamos según tu zona.",
  },
];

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
  const { id, title, shortTitle, category, image, price, originalPrice, stock, sold } =
    product;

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
    sold
      ? `Hola, he visto que este producto está vendido: ${shortTitle}\n${shareUrl}\n¿Tendréis otro igual o parecido?`
      : `Hola, me interesa este producto: ${shortTitle}\n${shareUrl}`,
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
      className="m-auto w-full max-w-5xl overflow-hidden rounded-xl bg-white p-0 text-ink-800 shadow-2xl outline-none backdrop:bg-ink-950/60 open:flex open:animate-slide-up open:flex-col max-sm:mb-0 max-sm:h-[94dvh] max-sm:max-h-[94dvh] max-sm:max-w-none max-sm:rounded-b-none sm:max-h-[90dvh]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-ink-200 px-4 py-2.5 sm:px-6">
        <Link
          to={{ cat: category }}
          className="truncate rounded text-xs font-semibold tracking-[0.12em] text-ink-500 uppercase transition hover:text-ink-950 focus-visible:outline-2"
        >
          {category}
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ficha"
          className={`${iconButton} -mr-2 bg-ink-100 hover:bg-ink-200`}
        >
          <CloseIcon className="size-5" />
        </button>
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="relative flex items-center justify-center bg-ink-100 p-6 sm:p-10">
            <div className="aspect-square w-full max-w-[min(100%,34dvh)] md:max-w-[440px]">
              <ProductImage
                src={image}
                alt={shortTitle}
                eager
                variant="large"
                className={`size-full object-contain mix-blend-multiply ${
                  sold ? "opacity-50 grayscale" : ""
                }`}
              />
            </div>
            {sold ? (
              <span className="absolute top-4 left-4 rounded-sm bg-ink-950 px-2 py-1 text-sm font-semibold tracking-[0.08em] text-white uppercase sm:top-6 sm:left-6">
                Vendido
              </span>
            ) : (
              product.discount !== null && (
                <span className="absolute top-4 left-4 rounded-sm bg-brand-600 px-2 py-1 text-sm font-semibold text-white tabular-nums sm:top-6 sm:left-6">
                  −{product.discount} %
                </span>
              )
            )}
          </div>

          <div className="flex flex-col gap-6 p-5 sm:p-8 lg:p-10">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                {product.brandName &&
                  (brandCount > 1 ? (
                    <Link
                      to={{ view: "all", brands: [product.brandSlug] }}
                      title={`Ver los ${brandCount} productos de ${product.brandName}`}
                      className="rounded text-xs font-semibold tracking-[0.12em] text-ink-950 uppercase underline decoration-ink-300 underline-offset-4 transition hover:decoration-ink-950 focus-visible:outline-2"
                    >
                      {product.brandName}
                    </Link>
                  ) : (
                    <span className="text-xs font-semibold tracking-[0.12em] text-ink-950 uppercase">
                      {product.brandName}
                    </span>
                  ))}
                {!sold && isTop && (
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-ink-950 px-2 py-0.5 text-[0.6875rem] font-semibold tracking-[0.08em] text-white uppercase">
                    <TrophyIcon className="size-3.5" />
                    Producto Top
                  </span>
                )}
              </div>
              <h2
                id={titleId}
                className="text-xl leading-snug font-semibold tracking-tight text-balance text-ink-950 sm:text-[1.625rem]"
              >
                {shortTitle}
              </h2>
              {!sold && (
                <div className="mt-5">
                  <Price
                    price={price}
                    originalPrice={originalPrice}
                    size="lg"
                    showSavings
                  />
                </div>
              )}
              {!sold && product.discount !== null && (
                <p className="mt-2 text-xs text-ink-500">
                  Precio tachado: precio en Amazon cuando lo adquirimos.{" "}
                  <Link
                    to={{ legal: "condiciones" }}
                    className="underline underline-offset-2"
                  >
                    Más información
                  </Link>
                </p>
              )}
              {sold ? (
                <div className="mt-5 rounded-lg border border-ink-200 bg-ink-50 p-4">
                  <p className="text-base font-semibold text-ink-950">Vendido</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">
                    Este producto ya se ha vendido. Escríbenos y te avisamos si llega otro
                    igual o parecido.
                  </p>
                </div>
              ) : (
                <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                  <CheckIcon className="size-4" />
                  {stock > 1 ? `Disponible · ${stock} unidades` : "Disponible"}
                </p>
              )}
              {brandCount > 1 && (
                <Link
                  to={{ view: "all", brands: [product.brandSlug] }}
                  className={`${textLink} mt-3`}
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
                className={`${button("whatsapp", "lg")} sm:flex-1 md:flex-none lg:flex-1`}
              >
                <WhatsAppIcon />
                {sold ? "Preguntar por uno similar" : "Pedir por WhatsApp"}
              </a>
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-pressed={isFavorite}
                className={`${button("secondary", "lg")} ${
                  isFavorite
                    ? "border-brand-600 text-brand-700 hover:border-brand-700"
                    : ""
                }`}
              >
                <HeartIcon filled={isFavorite} className="size-5" />
                {isFavorite ? "Guardado" : "Guardar"}
              </button>
            </div>

            {/* Lo que hay que saber antes de pedir, sin tener que preguntarlo. */}
            <ul className="grid gap-3 rounded-lg bg-ink-50 p-4 text-sm">
              {PURCHASE_INFO.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <Icon
                    className="mt-0.5 size-5 shrink-0 text-ink-900"
                    strokeWidth={1.75}
                  />
                  <span>
                    <span className="block font-semibold text-ink-950">{title}</span>
                    <span className="block leading-relaxed text-ink-600">{text}</span>
                  </span>
                </li>
              ))}
            </ul>

            {showFullTitle && (
              <section
                aria-labelledby={`${titleId}-desc`}
                className="border-t border-ink-200 pt-6"
              >
                <h3
                  id={`${titleId}-desc`}
                  className="text-xs font-semibold tracking-[0.14em] text-ink-950 uppercase"
                >
                  Descripción
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{title}</p>
              </section>
            )}

            <div className="border-t border-ink-200 pt-6">
              <ShareMenu title={shortTitle} url={shareUrl} />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section
            aria-labelledby={`${titleId}-related`}
            className="border-t border-ink-200 px-4 py-8 sm:px-8"
          >
            <h3
              id={`${titleId}-related`}
              className="mb-5 text-lg font-semibold tracking-tight text-ink-950"
            >
              También te puede interesar
            </h3>
            <Scroller as="ul" className="-mx-4 gap-4 px-4 pb-1 sm:-mx-0.5 sm:px-0.5">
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
