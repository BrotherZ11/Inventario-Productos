import { HeartIcon } from "../ui/icons";

export default function FavoriteButton({ title, isFavorite, onToggle, className = "" }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isFavorite}
      aria-label={
        isFavorite ? `Quitar ${title} de favoritos` : `Guardar ${title} en favoritos`
      }
      title={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
      className={`inline-flex size-9 items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgb(16_15_14/0.12)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95 ${
        isFavorite ? "text-brand-600" : "text-ink-700 hover:text-ink-950"
      } ${className}`}
    >
      <HeartIcon filled={isFavorite} strokeWidth={1.75} className="size-[1.125rem]" />
    </button>
  );
}
