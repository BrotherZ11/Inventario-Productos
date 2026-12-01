import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { searchCatalog } from "../../catalog/search";
import { formatPrice, normalizeText, pluralize } from "../../lib/format";
import ProductImage from "../product/ProductImage";
import {
  ArrowUpLeftIcon,
  ClockIcon,
  CloseIcon,
  GridIcon,
  SearchIcon,
  StoreIcon,
} from "../ui/icons";

const MAX_PRODUCTS = 5;
const MAX_CATEGORIES = 3;
const MAX_BRANDS = 3;

/**
 * Buscador con sugerencias (patrón combobox de ARIA):
 * - Mientras se escribe muestra productos y categorías que encajan.
 * - Con el campo vacío muestra las búsquedas recientes.
 * - Flechas ↑/↓ para moverse, Enter para elegir, Escape para cerrar.
 * `resetKey` cambia al navegar: entonces el texto vuelve a ser `value`.
 */
export default function SearchBox({
  value,
  resetKey,
  products,
  categories,
  brands = [],
  recentSearches = [],
  onSearch,
  onOpenProduct,
  onSelectCategory,
  onSelectBrand,
  onClearRecent,
}) {
  const [text, setText] = useState(value);
  const syncKey = `${value}|${resetKey}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();

  // Al navegar (otra sección, volver atrás…) el campo refleja la búsqueda
  // actual, para no dejar escrito un texto que ya no se está buscando.
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    setText(value);
    setOpen(false);
  }

  const deferredText = useDeferredValue(text);
  const query = normalizeText(deferredText);

  const suggestions = useMemo(() => {
    if (query.length < 2) return null;
    const { results, correctedQuery } = searchCatalog(products, deferredText);
    const matchingCategories = categories
      .filter((c) => normalizeText(c.name).includes(query))
      .slice(0, MAX_CATEGORIES);
    // Marcas cuyo nombre empieza por lo escrito (o por alguna de sus palabras).
    const matchingBrands = brands
      .filter((b) => {
        const name = normalizeText(b.name);
        return (
          name.startsWith(query) || name.split(/[\s-]+/).some((w) => w.startsWith(query))
        );
      })
      .slice(0, MAX_BRANDS);
    return {
      total: results.length,
      correctedQuery,
      products: results.slice(0, MAX_PRODUCTS),
      categories: matchingCategories,
      brands: matchingBrands,
    };
  }, [products, categories, brands, deferredText, query]);

  // Lista plana de opciones navegables con el teclado.
  const options = [];
  if (suggestions) {
    options.push({ type: "search", text: text.trim() });
    for (const b of suggestions.brands) options.push({ type: "brand", brand: b });
    for (const c of suggestions.categories)
      options.push({ type: "category", category: c });
    for (const p of suggestions.products) options.push({ type: "product", product: p });
  } else if (!text.trim()) {
    for (const r of recentSearches) options.push({ type: "recent", text: r });
  }

  const showPanel = open && (options.length > 0 || Boolean(suggestions));

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function close({ blur = false } = {}) {
    setOpen(false);
    setActiveIndex(-1);
    if (blur) inputRef.current?.blur(); // oculta el teclado en el móvil
  }

  function submit(searchText) {
    const q = searchText.trim();
    if (!q) return;
    setText(q);
    close({ blur: true });
    onSearch(q);
  }

  function choose(option) {
    if (option.type === "search" || option.type === "recent") {
      submit(option.text);
    } else if (option.type === "brand") {
      close({ blur: true });
      onSelectBrand(option.brand.slug);
    } else if (option.type === "category") {
      close({ blur: true });
      onSelectCategory(option.category.name);
    } else {
      close({ blur: true });
      onOpenProduct(option.product);
    }
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!options.length) return;
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((i) => (i + step + options.length + 1) % (options.length + 1));
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        close();
      } else if (text) {
        e.preventDefault();
        setText("");
      }
    }
  }

  // El índice options.length representa "ninguna opción" (vuelta al campo).
  const active = activeIndex >= 0 && activeIndex < options.length ? activeIndex : -1;
  const optionId = (i) => `${listId}-opt-${i}`;

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0) choose(options[active]);
          else submit(text);
        }}
        className="relative"
      >
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-[1.125rem] -translate-y-1/2 text-ink-500" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label="Buscar productos"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActiveIndex(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="¿Qué estás buscando?"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-11 w-full rounded-md border border-transparent bg-ink-100 pr-24 pl-11 text-base text-ink-950 transition placeholder:text-ink-500 hover:bg-ink-200/70 focus:border-ink-900 focus:bg-white focus:ring-0 focus:outline-none sm:text-[0.9375rem] [&::-webkit-search-cancel-button]:hidden"
        />
        <div className="absolute inset-y-0 right-1 flex items-center gap-0.5">
          {text && (
            <button
              type="button"
              onClick={() => {
                setText("");
                setActiveIndex(-1);
                setOpen(true);
                inputRef.current?.focus();
              }}
              aria-label="Borrar texto"
              className="inline-flex size-9 items-center justify-center rounded-md text-ink-500 transition hover:bg-ink-200 hover:text-ink-900 focus-visible:outline-2"
            >
              <CloseIcon className="size-4" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Buscar"
            className="inline-flex h-9 items-center justify-center rounded bg-ink-900 px-3 text-white transition hover:bg-ink-700 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <SearchIcon className="size-4" />
          </button>
        </div>
      </form>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(70dvh,32rem)] animate-fade-in overflow-y-auto overscroll-contain rounded-lg border border-ink-200 bg-white py-2 shadow-[0_16px_40px_-12px_rgb(16_15_14/0.25)]">
          {!suggestions && (
            <div className="flex items-center justify-between px-4 pt-1 pb-2">
              <p className="text-xs font-semibold tracking-wide text-ink-500 uppercase">
                Búsquedas recientes
              </p>
              <button
                type="button"
                onClick={onClearRecent}
                className="rounded text-xs font-medium text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline"
              >
                Borrar
              </button>
            </div>
          )}

          {suggestions && suggestions.total === 0 && (
            <p className="px-4 pt-1 pb-3 text-sm text-ink-600">
              No hay productos que coincidan con «{text.trim()}». Prueba con otra palabra.
            </p>
          )}

          <ul id={listId} role="listbox" aria-label="Sugerencias">
            {options.map((option, i) => (
              <SuggestionOption
                key={optionKey(option)}
                id={optionId(i)}
                option={option}
                active={i === active}
                total={suggestions?.total ?? 0}
                correctedQuery={suggestions?.correctedQuery}
                onChoose={() => choose(option)}
                onHover={() => setActiveIndex(i)}
                onFill={(t) => {
                  setText(t);
                  inputRef.current?.focus();
                }}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function optionKey(option) {
  if (option.type === "product") return `p-${option.product.id}`;
  if (option.type === "category") return `c-${option.category.name}`;
  if (option.type === "brand") return `b-${option.brand.slug}`;
  return `${option.type}-${option.text}`;
}

const rowClass = (active) =>
  `flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm transition ${active ? "bg-ink-100" : "hover:bg-ink-50"}`;

function SuggestionOption({
  id,
  option,
  active,
  total,
  correctedQuery,
  onChoose,
  onHover,
  onFill,
}) {
  const common = {
    id,
    role: "option",
    "aria-selected": active,
    onMouseEnter: onHover,
    // mousedown evita que el campo pierda el foco antes del clic.
    onMouseDown: (e) => e.preventDefault(),
    onClick: onChoose,
  };

  if (option.type === "search") {
    return (
      <li {...common} className={`${rowClass(active)} border-b border-ink-100 pb-3`}>
        <SearchIcon className="size-4 shrink-0 text-ink-500" />
        <span className="min-w-0 flex-1 truncate">
          {total > 0 ? (
            <>
              Ver {pluralize(total, "resultado")} de{" "}
              <strong className="font-semibold text-ink-900">
                «{correctedQuery ?? option.text}»
              </strong>
            </>
          ) : (
            <>
              Buscar{" "}
              <strong className="font-semibold text-ink-900">«{option.text}»</strong>
            </>
          )}
        </span>
      </li>
    );
  }

  if (option.type === "recent") {
    return (
      <li {...common} className={rowClass(active)}>
        <ClockIcon className="size-4 shrink-0 text-ink-400" />
        <span className="min-w-0 flex-1 truncate text-ink-800">{option.text}</span>
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Escribir «${option.text}» en el buscador`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation();
            onFill(option.text);
          }}
          className="-mr-2 inline-flex size-8 items-center justify-center rounded text-ink-400 hover:bg-ink-200 hover:text-ink-700"
        >
          <ArrowUpLeftIcon className="size-4" />
        </button>
      </li>
    );
  }

  if (option.type === "brand") {
    return (
      <li {...common} className={rowClass(active)}>
        <StoreIcon className="size-4 shrink-0 text-ink-500" />
        <span className="min-w-0 flex-1 truncate">
          Marca{" "}
          <strong className="font-semibold text-ink-900">{option.brand.name}</strong>
        </span>
        <span className="text-xs text-ink-500 tabular-nums">
          {pluralize(option.brand.count, "producto")}
        </span>
      </li>
    );
  }

  if (option.type === "category") {
    return (
      <li {...common} className={rowClass(active)}>
        <GridIcon className="size-4 shrink-0 text-ink-500" />
        <span className="min-w-0 flex-1 truncate">
          Categoría{" "}
          <strong className="font-semibold text-ink-900">{option.category.name}</strong>
        </span>
        <span className="text-xs text-ink-500 tabular-nums">{option.category.count}</span>
      </li>
    );
  }

  const { product } = option;
  return (
    <li {...common} className={rowClass(active)}>
      <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded bg-ink-100 p-1">
        <ProductImage
          src={product.image}
          alt=""
          variant="thumb"
          className="size-full object-contain mix-blend-multiply"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 leading-snug text-ink-900">
          {product.shortTitle}
        </span>
        <span className="text-xs text-ink-500">
          {product.brandName ? `${product.brandName} · ` : ""}
          {product.category}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block font-semibold text-ink-900 tabular-nums">
          {formatPrice(product.price) ?? "Consultar"}
        </span>
        {product.discount !== null && (
          <span className="text-xs font-semibold text-brand-600">
            −{product.discount} %
          </span>
        )}
      </span>
    </li>
  );
}
