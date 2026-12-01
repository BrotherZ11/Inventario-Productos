import Scroller from "../ui/Scroller";
import { CloseIcon } from "../ui/icons";

const chip =
  "inline-flex h-9 shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2";

/**
 * Fila de filtros de selección única (franjas de precio, categorías de una
 * búsqueda…). Pulsar el filtro activo lo desactiva.
 */
export default function FilterChips({ label, title, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="-mx-4 sm:mx-0">
      <Scroller className="items-center gap-2 px-4 py-0.5 sm:px-0.5">
        {title && (
          <span className="shrink-0 snap-start pr-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {title}
          </span>
        )}
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? "" : option.value)}
              className={`${chip} ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {option.label}
              {option.count != null && (
                <span
                  className={`text-xs tabular-nums ${active ? "text-slate-300" : "text-slate-500"}`}
                >
                  {option.count}
                </span>
              )}
              {active && <CloseIcon className="-mr-1 size-3.5" />}
            </button>
          );
        })}
      </Scroller>
    </div>
  );
}
