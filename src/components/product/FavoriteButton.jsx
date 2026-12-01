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
      className={`inline-flex size-9 items-center justify-center rounded-full bg-white/95 ring-1 ring-slate-900/10 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95 ${
        isFavorite ? "text-red-500" : "text-slate-500 hover:text-red-500"
      } ${className}`}
    >
      <HeartIcon filled={isFavorite} className="size-[1.15rem]" />
    </button>
  );
}
