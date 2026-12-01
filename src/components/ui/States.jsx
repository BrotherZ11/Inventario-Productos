import { AlertIcon, PackageIcon, RefreshIcon } from "./icons";

export function EmptyState({ title, description, action }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center"
    >
      <PackageIcon className="mb-4 size-12 text-slate-300" />
      <p className="text-lg font-semibold text-slate-800">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      )}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-6 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-3xl border border-red-100 bg-red-50 px-6 py-14 text-center"
    >
      <AlertIcon className="mb-3 size-10 text-red-500" />
      <p className="text-lg font-semibold text-red-800">
        No se pudieron cargar los productos
      </p>
      <p className="mt-1 max-w-md text-sm text-red-700/80">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-red-700 shadow-sm ring-1 ring-red-200 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          <RefreshIcon className="size-4" />
          Reintentar
        </button>
      )}
    </div>
  );
}
