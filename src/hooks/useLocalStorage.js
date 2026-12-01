import { useCallback, useMemo, useSyncExternalStore } from "react";

// Notifica a todos los hooks de esta pestaña cuando cambia un valor
// (el evento "storage" solo llega a las otras pestañas).
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readRaw(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // p. ej. almacenamiento bloqueado en modo privado
  }
}

function parse(raw, fallback) {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Estado persistido en localStorage y sincronizado entre componentes y
 * pestañas. Si cambia `key`, se lee el valor guardado bajo la nueva clave.
 * Guardar `null`/`undefined` elimina la entrada.
 */
export default function useLocalStorage(key, fallback) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );

  // `fallback` se usa solo como valor por defecto; no debe forzar recálculos.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => parse(raw, fallback), [raw]);

  const setValue = useCallback(
    (next) => {
      const current = parse(readRaw(key), fallback);
      const resolved = typeof next === "function" ? next(current) : next;
      try {
        if (resolved == null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch (error) {
        console.warn(`No se pudo guardar "${key}" en localStorage`, error);
      }
      listeners.forEach((listener) => listener());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, setValue];
}
