import { useEffect, useId, useRef } from "react";
import { WHATSAPP_PHONE } from "../../config";
import { buildProductShareUrl } from "../../lib/shareUrl";
import { CloseIcon, HeartIcon, WhatsAppIcon } from "../ui/icons";
import FavoriteButton from "./FavoriteButton";
import Price from "./Price";
import ProductImage from "./ProductImage";
import ShareMenu from "./ShareMenu";

/**
 * Ficha de producto en un <dialog> modal nativo: el navegador gestiona el
 * foco, la tecla Escape y la inercia del resto de la página.
 */
export default function ProductDetail({
  product,
  isFavorite,
  onToggleFavorite,
  onClose,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const { id, title, category, image, price, originalPrice } = product;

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

  const shareUrl = buildProductShareUrl(id);
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    `Hola, me interesa: ${title}\n${shareUrl}`,
  )}`;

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
      className="m-auto w-full max-w-4xl overflow-hidden rounded-3xl bg-white p-0 text-slate-800 shadow-2xl outline-none backdrop:bg-slate-900/60 backdrop:backdrop-blur-sm open:flex open:animate-slide-up open:flex-col max-sm:mb-0 max-sm:max-h-[92dvh] max-sm:max-w-none max-sm:rounded-b-none sm:max-h-[88dvh]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-6">
        <span className="truncate text-sm font-medium text-slate-500">
          Detalles del producto
        </span>
        <div className="flex items-center gap-2">
          <FavoriteButton
            title={title}
            isFavorite={isFavorite}
            onToggle={onToggleFavorite}
            className="bg-slate-100!"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="inline-flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="grid md:grid-cols-2">
          <div className="flex min-h-72 items-center justify-center bg-slate-50 p-6 md:p-8">
            <ProductImage
              src={image}
              alt={title}
              className="max-h-[50dvh] w-full rounded-xl object-contain md:max-h-[420px]"
            />
          </div>

          <div className="flex flex-col gap-6 p-6 md:p-8">
            <div>
              <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
                {category}
              </p>
              <h2
                id={titleId}
                className="mt-1 text-2xl leading-tight font-bold text-slate-900 md:text-3xl"
              >
                {title}
              </h2>
              <div className="mt-4">
                <Price price={price} originalPrice={originalPrice} size="lg" />
              </div>
            </div>

            <p className="text-slate-600">
              Contacta con nosotros para más información sobre este producto. Estamos
              disponibles para resolver tus dudas y gestionar tu pedido.
            </p>

            <div>
              <ShareMenu title={title} url={shareUrl} />
            </div>
          </div>
        </div>
      </div>

      <footer className="flex flex-col gap-3 border-t border-slate-100 bg-white px-4 py-4 sm:flex-row sm:px-6">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-green-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 active:scale-[0.98]"
        >
          <WhatsAppIcon />
          Contactar por WhatsApp
        </a>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-pressed={isFavorite}
          className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-6 py-3.5 text-base font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
            isFavorite
              ? "border-red-100 bg-red-50 text-red-600 hover:bg-red-100"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <HeartIcon filled={isFavorite} className="size-5" />
          {isFavorite ? "En favoritos" : "Añadir a favoritos"}
        </button>
      </footer>
    </dialog>
  );
}
