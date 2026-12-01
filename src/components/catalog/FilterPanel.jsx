import { useId, useState } from "react";
import { PRICE_BANDS } from "../../catalog/catalog";
import { formatNumber, normalizeText } from "../../lib/format";
import { CheckIcon, ChevronDownIcon, CloseIcon, SearchIcon } from "../ui/icons";

// Marcas visibles antes de pulsar «Ver todas».
const BRANDS_PREVIEW = 8;

/**
 * Filtros de un listado: categoría (solo en búsquedas), marca y precio.
 * Se usa en la barra lateral (escritorio) y en el panel de filtros (móvil).
 * Cada opción muestra cuántos productos quedarían al elegirla.
 */
export default function FilterPanel({ facets, filters, brandNames, onChange }) {
  const { categories, brands, prices } = facets;

  return (
    <div className="flex flex-col divide-y divide-slate-200">
      {categories.length > 1 && (
        <FilterSection title="Categoría">
          <ul className="grid gap-0.5">
            {categories.map((c) => (
              <li key={c.name}>
                <OptionRow
                  type="radio"
                  label={c.name}
                  count={c.count}
                  checked={filters.category === c.name}
                  onToggle={() =>
                    onChange({ cat: filters.category === c.name ? null : c.name })
                  }
                />
              </li>
            ))}
          </ul>
        </FilterSection>
      )}

      {(brands.length > 0 || filters.brands.length > 0) && (
        <BrandFilter
          brands={brands}
          selected={filters.brands}
          brandNames={brandNames}
          onChange={(next) => onChange({ brands: next })}
        />
      )}

      <FilterSection title="Precio">
        <ul className="grid gap-0.5">
          {PRICE_BANDS.map((band) => {
            const count = prices[band.value] ?? 0;
            const checked = filters.price === band.value;
            return (
              <li key={band.value}>
                <OptionRow
                  type="radio"
                  label={band.label}
                  count={count}
                  checked={checked}
                  disabled={count === 0 && !checked}
                  onToggle={() => onChange({ price: checked ? "" : band.value })}
                />
              </li>
            );
          })}
        </ul>
      </FilterSection>
    </div>
  );
}

function FilterSection({ title, action, children }) {
  return (
    <section className="py-4 first:pt-0 last:pb-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/**
 * Filtro por marca, de selección múltiple. Hay cientos de marcas, así que se
 * muestran las que tienen más productos, con un buscador y «Ver todas».
 */
function BrandFilter({ brands, selected, brandNames, onChange }) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const inputId = useId();

  const selectedSet = new Set(selected);
  // Marcas elegidas que ya no tienen productos con los filtros actuales:
  // se siguen mostrando para poder quitarlas.
  const missing = selected
    .filter((slug) => !brands.some((b) => b.slug === slug))
    .map((slug) => ({ slug, name: brandNames?.get(slug) ?? slug, count: 0 }));
  const all = [...missing, ...brands];

  const q = normalizeText(query);
  let visible;
  if (q) {
    visible = all.filter((b) => normalizeText(b.name).includes(q));
  } else if (expanded) {
    visible = all;
  } else {
    // Las elegidas siempre a la vista, y después las de más productos.
    const top = all.filter((b) => !selectedSet.has(b.slug)).slice(0, BRANDS_PREVIEW);
    visible = [...all.filter((b) => selectedSet.has(b.slug)), ...top];
  }

  const toggle = (slug) =>
    onChange(
      selectedSet.has(slug) ? selected.filter((s) => s !== slug) : [...selected, slug],
    );

  return (
    <FilterSection
      title="Marca"
      action={
        selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="rounded text-xs font-medium text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline focus-visible:outline-2"
          >
            Quitar ({selected.length})
          </button>
        )
      }
    >
      {all.length > BRANDS_PREVIEW && (
        <div className="relative mb-2">
          <label htmlFor={inputId} className="sr-only">
            Buscar marca
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-slate-400" />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar marca"
            autoComplete="off"
            className="h-9 w-full rounded-lg border border-slate-300 bg-white pr-8 pl-8 text-sm text-slate-900 placeholder:text-slate-500 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Borrar búsqueda de marca"
              className="absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:text-slate-700"
            >
              <CloseIcon className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="px-1 py-2 text-sm text-slate-500">Ninguna marca coincide.</p>
      ) : (
        <ul
          className={`grid gap-0.5 ${expanded || q ? "max-h-72 overflow-y-auto overscroll-contain pr-1" : ""}`}
        >
          {visible.map((b) => (
            <li key={b.slug}>
              <OptionRow
                type="checkbox"
                label={b.name}
                count={b.count}
                checked={selectedSet.has(b.slug)}
                onToggle={() => toggle(b.slug)}
              />
            </li>
          ))}
        </ul>
      )}

      {!q && all.length > BRANDS_PREVIEW + selected.length && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="mt-2 inline-flex items-center gap-1 rounded px-1 text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline focus-visible:outline-2"
        >
          {expanded ? "Ver menos" : `Ver todas (${formatNumber(all.length)})`}
          <ChevronDownIcon
            className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </FilterSection>
  );
}

/** Casilla (o botón de opción) con su etiqueta y el número de productos. */
function OptionRow({ type, label, count, checked, disabled = false, onToggle }) {
  const round = type === "radio" ? "rounded-full" : "rounded";
  return (
    <label
      className={`flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-1 py-1 text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 ${
        disabled ? "cursor-not-allowed opacity-45" : "hover:bg-slate-100"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`flex size-[1.125rem] shrink-0 items-center justify-center border transition ${round} ${
          checked
            ? "border-slate-900 bg-slate-900 text-white"
            : "border-slate-300 bg-white"
        }`}
      >
        {checked &&
          (type === "radio" ? (
            <span className="size-1.5 rounded-full bg-white" />
          ) : (
            <CheckIcon className="size-3" strokeWidth={3} />
          ))}
      </span>
      <span
        className={`min-w-0 flex-1 truncate ${checked ? "font-semibold text-slate-900" : "text-slate-700"}`}
      >
        {label}
      </span>
      <span className="shrink-0 text-xs text-slate-500 tabular-nums">
        {formatNumber(count)}
      </span>
    </label>
  );
}
