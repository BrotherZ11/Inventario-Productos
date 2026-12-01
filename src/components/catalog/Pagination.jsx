import { getPageItems } from "../../catalog/catalog";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/icons";

const stepClass =
  "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:pointer-events-none disabled:opacity-40";

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Paginación" className="mt-10 flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className={stepClass}
        >
          <ChevronLeftIcon className="size-4" />
          <span className="sr-only sm:not-sr-only">Anterior</span>
        </button>

        <ol className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
          {getPageItems(page, totalPages).map((item, i) =>
            item === "…" ? (
              <li
                key={`gap-${i}`}
                aria-hidden="true"
                className="flex size-8 items-center justify-center text-xs text-slate-400 sm:size-10"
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
                  className={`flex size-8 items-center justify-center rounded-full text-sm font-medium tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:size-10 ${
                    item === page
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                      : "text-slate-600 hover:bg-white hover:text-indigo-700"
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
          className={stepClass}
        >
          <span className="sr-only sm:not-sr-only">Siguiente</span>
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
      <p className="text-xs text-slate-400">
        Página <span className="font-medium text-slate-600">{page}</span> de{" "}
        <span className="font-medium text-slate-600">{totalPages}</span>
      </p>
    </nav>
  );
}
