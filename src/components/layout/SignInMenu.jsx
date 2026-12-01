import { useEffect, useId, useRef, useState } from "react";
import { loadGoogleIdentity } from "../../lib/googleIdentity";
import { UserIcon } from "../ui/icons";
import GoogleSignInButton from "./GoogleSignInButton";

// Precarga la librería de Google (sin esperar ni mostrar errores).
const preload = () => loadGoogleIdentity().catch(() => {});

/**
 * Botón «Iniciar sesión» ligero. La librería de Google (~100 KB) ya no se
 * descarga en cada visita: se precarga al pasar el ratón o enfocar el botón
 * y, al pulsarlo, se muestra el botón oficial de Google en un menú.
 */
export default function SignInMenu({ clientId, onLogin }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const panelId = useId();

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
        onPointerEnter={preload}
        onFocus={preload}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Iniciar sesión"
        className="inline-flex h-10 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-ink-800 transition hover:bg-ink-100 hover:text-ink-950 focus-visible:outline-2"
      >
        <UserIcon className="size-5" strokeWidth={1.75} />
        <span className="hidden lg:inline">Iniciar sesión</span>
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute right-0 z-50 mt-2 w-72 animate-fade-in rounded-lg border border-ink-200 bg-white p-4 shadow-[0_16px_40px_-12px_rgb(16_15_14/0.25)]"
        >
          <p className="text-sm font-semibold text-ink-950">Inicia sesión</p>
          <p className="mt-1 mb-3 text-sm leading-relaxed text-ink-600">
            Opcional: guarda tus favoritos a tu nombre en este navegador.
          </p>
          <GoogleSignInButton
            clientId={clientId}
            onLogin={(user) => {
              setOpen(false);
              onLogin(user);
            }}
          />
        </div>
      )}
    </div>
  );
}
