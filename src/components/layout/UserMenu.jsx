import { useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon, LogOutIcon } from "../ui/icons";

export default function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Cuenta de ${user.name}`}
        className="inline-flex items-center gap-2 rounded-full p-1 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        {user.picture ? (
          <img
            src={user.picture}
            alt=""
            referrerPolicy="no-referrer"
            className="size-8 rounded-full border border-slate-200 sm:size-9"
          />
        ) : (
          <span className="flex size-8 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 sm:size-9">
            {user.name?.[0] ?? "?"}
          </span>
        )}
        <span className="hidden max-w-32 truncate text-sm font-medium text-slate-700 md:inline">
          {user.name}
        </span>
        <ChevronDownIcon
          className={`size-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 animate-fade-in overflow-hidden rounded-xl border border-slate-100 bg-white py-1 shadow-xl"
        >
          <div className="border-b border-slate-100 px-4 py-2.5">
            <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none"
          >
            <LogOutIcon className="size-4" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
