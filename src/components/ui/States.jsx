import { AlertIcon, PackageIcon, RefreshIcon } from "./icons";

const primaryButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2";

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = PackageIcon,
  children,
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"
    >
      <Icon className="mb-4 size-12 text-slate-300" />
      <p className="text-lg font-semibold text-balance text-slate-900">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-balance text-slate-600">
          {description}
        </p>
      )}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={`mt-6 ${primaryButton}`}
        >
          {action.label}
        </button>
      )}
      {children}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-2xl border border-red-100 bg-red-50 px-6 py-14 text-center"
    >
      <AlertIcon className="mb-3 size-10 text-red-500" />
      <p className="text-lg font-semibold text-red-900">
        No se pudieron cargar los productos
      </p>
      <p className="mt-1 max-w-md text-sm text-red-800/80">
        Comprueba tu conexión e inténtalo de nuevo.
        {message && <span className="mt-1 block text-xs opacity-80">{message}</span>}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-red-800 ring-1 ring-red-200 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <RefreshIcon className="size-4" />
          Reintentar
        </button>
      )}
    </div>
  );
}
