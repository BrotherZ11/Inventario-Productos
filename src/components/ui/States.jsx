import { AlertIcon, PackageIcon, RefreshIcon } from "./icons";
import { button } from "./styles";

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
      className="flex flex-col items-center rounded-xl bg-ink-50 px-6 py-16 text-center"
    >
      <span className="mb-5 flex size-14 items-center justify-center rounded-full bg-white text-ink-500 shadow-[0_1px_3px_rgb(16_15_14/0.08)]">
        <Icon className="size-6" strokeWidth={1.5} />
      </span>
      <p className="text-lg font-semibold tracking-tight text-balance text-ink-950">
        {title}
      </p>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-balance text-ink-600">
          {description}
        </p>
      )}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={`mt-7 ${button("primary", "md")}`}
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
      className="flex flex-col items-center rounded-xl bg-ink-50 px-6 py-16 text-center"
    >
      <span className="mb-5 flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <AlertIcon className="size-6" />
      </span>
      <p className="text-lg font-semibold tracking-tight text-ink-950">
        No se pudieron cargar los productos
      </p>
      <p className="mt-2 max-w-md text-sm text-ink-600">
        Comprueba tu conexión e inténtalo de nuevo.
        {message && <span className="mt-1 block text-xs text-ink-500">{message}</span>}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={`mt-7 ${button("secondary", "md")}`}
        >
          <RefreshIcon className="size-4" />
          Reintentar
        </button>
      )}
    </div>
  );
}
