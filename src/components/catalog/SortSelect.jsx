import { useId } from "react";
import { SORT_OPTIONS } from "../../catalog/catalog";
import { ChevronDownIcon } from "../ui/icons";

export default function SortSelect({ value, onChange }) {
  const id = useId();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-sm whitespace-nowrap text-slate-500">
        Ordenar por
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none rounded-full border border-slate-200 bg-white py-2 pr-9 pl-4 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 focus:outline-none"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}
