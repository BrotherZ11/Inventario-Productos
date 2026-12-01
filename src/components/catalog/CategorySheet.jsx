import { useEffect, useRef } from "react";
import Link from "../ui/Link";
import {
  ChevronRightIcon,
  CloseIcon,
  SparklesIcon,
  TagIcon,
  TrophyIcon,
} from "../ui/icons";

/**
 * Panel con todas las secciones y categorías. En el móvil se abre desde la
 * barra inferior como una hoja que sube desde abajo.
 */
export default function CategorySheet({ categories, total, active, onClose }) {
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

  const row = (isActive) =>
    `flex items-center gap-3 rounded-lg px-3 py-3 text-[0.9375rem] transition focus-visible:outline-2 focus-visible:-outline-offset-2 ${
      isActive ? "bg-slate-900 text-white" : "text-slate-800 hover:bg-slate-100"
    }`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="category-sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/50 open:flex open:animate-slide-up open:flex-col max-sm:mb-0 max-sm:max-h-[85dvh] max-sm:max-w-none max-sm:rounded-b-none sm:max-h-[80dvh]"
    >
      <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
        <h2 id="category-sheet-title" className="text-base font-semibold text-slate-900">
          Categorías
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="inline-flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 focus-visible:outline-2"
        >
          <CloseIcon className="size-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 pb-safe">
        <ul className="grid gap-0.5">
          {[
            { key: "top", label: "Productos Top", to: { view: "top" }, icon: TrophyIcon },
            { key: "new", label: "Novedades", to: { view: "new" }, icon: SparklesIcon },
            {
              key: "all",
              label: "Todo el catálogo",
              to: { view: "all" },
              icon: TagIcon,
              count: total,
            },
          ].map(({ key, label, to, icon: Icon, count }) => (
            <li key={key}>
              <Link to={to} onClick={onClose} className={row(active === key)}>
                <Icon
                  className={`size-5 ${active === key ? "text-brand-300" : "text-brand-600"}`}
                />
                <span className="flex-1 font-medium">{label}</span>
                {count != null && (
                  <span className="text-sm tabular-nums opacity-70">{count}</span>
                )}
                <ChevronRightIcon className="size-4 opacity-50" />
              </Link>
            </li>
          ))}
        </ul>
        <hr className="mx-3 my-2 border-slate-100" />
        <ul className="grid gap-0.5">
          {categories.map((c) => (
            <li key={c.name}>
              <Link
                to={{ cat: c.name }}
                onClick={onClose}
                className={row(active === c.name)}
              >
                <span className="flex-1">{c.name}</span>
                <span className="text-sm tabular-nums opacity-70">{c.count}</span>
                <ChevronRightIcon className="size-4 opacity-50" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
