import { useEffect, useRef } from "react";
import { pluralize } from "../../lib/format";
import { CloseIcon } from "../ui/icons";
import FilterPanel from "./FilterPanel";

/**
 * Filtros en el móvil: hoja que sube desde abajo. Los cambios se aplican al
 * momento y el botón inferior dice cuántos productos quedan.
 */
export default function FilterSheet({
  facets,
  filters,
  brandNames,
  resultCount,
  activeCount,
  onChange,
  onClear,
  onClose,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="filter-sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/50 open:flex open:animate-slide-up open:flex-col max-sm:mb-0 max-sm:max-h-[88dvh] max-sm:max-w-none max-sm:rounded-b-none sm:max-h-[85dvh]"
    >
      <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
        <h2 id="filter-sheet-title" className="text-base font-semibold text-slate-900">
          Filtros
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar filtros"
          className="inline-flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 focus-visible:outline-2"
        >
          <CloseIcon className="size-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
        <FilterPanel
          facets={facets}
          filters={filters}
          brandNames={brandNames}
          onChange={onChange}
        />
      </div>

      <footer className="flex gap-3 border-t border-slate-100 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={onClear}
          disabled={activeCount === 0}
          className="inline-flex h-12 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
        >
          Borrar
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-12 flex-1 items-center justify-center rounded-lg bg-slate-900 px-4 text-base font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {resultCount === 0
            ? "Sin resultados"
            : `Ver ${pluralize(resultCount, "producto")}`}
        </button>
      </footer>
    </dialog>
  );
}
