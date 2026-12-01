import { useRef } from "react";
import { CloseIcon, SearchIcon } from "../ui/icons";

export default function SearchBox({ value, onChange, placeholder = "Buscar producto…" }) {
  const inputRef = useRef(null);

  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        inputRef.current?.blur(); // oculta el teclado en móvil
      }}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-400" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.preventDefault();
            onChange("");
          }
        }}
        placeholder={placeholder}
        aria-label="Buscar productos"
        autoComplete="off"
        enterKeyHint="search"
        className="w-full rounded-full border border-slate-200 bg-white/90 py-2.5 pr-10 pl-11 text-base text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          aria-label="Limpiar búsqueda"
          className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </form>
  );
}
