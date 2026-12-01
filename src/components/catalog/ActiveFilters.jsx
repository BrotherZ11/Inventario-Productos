import { CloseIcon } from "../ui/icons";

/**
 * Filtros aplicados, como etiquetas que se quitan con un toque, y un botón
 * para quitarlos todos. `items` = [{ key, label, onRemove }].
 */
export default function ActiveFilters({ items, onClearAll }) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Filtros aplicados">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={item.onRemove}
          aria-label={`Quitar filtro ${item.label}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-slate-900 pr-2 pl-3 text-sm font-medium text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {item.label}
          <CloseIcon className="size-3.5 opacity-80" />
        </button>
      ))}
      {items.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="h-8 rounded px-1.5 text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline focus-visible:outline-2"
        >
          Borrar todo
        </button>
      )}
    </div>
  );
}
