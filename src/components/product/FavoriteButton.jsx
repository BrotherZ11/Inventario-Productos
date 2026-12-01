import { HeartIcon } from "../ui/icons";

export default function FavoriteButton({ title, isFavorite, onToggle, className = "" }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isFavorite}
      aria-label={
        isFavorite ? `Quitar ${title} de favoritos` : `Añadir ${title} a favoritos`
      }
      title={isFavorite ? "Quitar de favoritos" : "Añadir a favoritos"}
      className={`inline-flex size-9 items-center justify-center rounded-full shadow-sm ring-1 ring-black/5 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 active:scale-95 ${
        isFavorite
          ? "bg-white text-red-500"
          : "bg-white/90 text-slate-500 backdrop-blur hover:bg-white hover:text-red-500"
      } ${className}`}
    >
      <HeartIcon filled={isFavorite} className="size-5" />
    </button>
  );
}
