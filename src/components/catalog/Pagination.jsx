import { getPageItems } from "../../catalog/catalog";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/icons";

const stepClass =
  "inline-flex h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-sm sm:h-10 sm:px-3 font-medium text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-40";

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Paginación" className="mt-10 flex flex-col items-center gap-3">
      <div className="flex items-center justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Página anterior"
          className={stepClass}
        >
          <ChevronLeftIcon className="size-4" />
          <span className="hidden sm:inline">Anterior</span>
        </button>

        <ol className="flex items-center gap-0.5 sm:gap-1">
          {getPageItems(page, totalPages).map((item, i) =>
            item === "…" ? (
              <li
                key={`gap-${i}`}
                aria-hidden="true"
                className="flex w-5 items-center justify-center text-sm text-slate-400"
              >
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-current={item === page ? "page" : undefined}
                  aria-label={`Página ${item}`}
                  className={`flex size-9 items-center justify-center rounded-lg text-sm font-medium tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:size-10 ${
                    item === page
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-200/70"
                  }`}
                >
                  {item}
                </button>
              </li>
            ),
          )}
        </ol>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Página siguiente"
          className={stepClass}
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
      <p className="text-xs text-slate-500">
        Página {page} de {totalPages}
      </p>
    </nav>
  );
}
