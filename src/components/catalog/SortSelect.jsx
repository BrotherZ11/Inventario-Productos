import { useId } from "react";
import { SORT_OPTIONS } from "../../catalog/catalog";
import { ChevronDownIcon } from "../ui/icons";

export default function SortSelect({ value, onChange, relevanceLabel = "Recomendados" }) {
  const id = useId();

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor={id}
        className="text-sm whitespace-nowrap text-ink-500 max-sm:sr-only"
      >
        Ordenar
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 appearance-none rounded-md border border-ink-300 bg-white pr-9 pl-3 text-sm font-medium text-ink-950 transition hover:border-ink-900 focus:border-ink-900 focus:ring-1 focus:ring-ink-900 focus:outline-none"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.value === "" ? relevanceLabel : option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-500" />
      </div>
    </div>
  );
}
