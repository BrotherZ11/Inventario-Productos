import { useCallback, useEffect, useState } from "react";
import { fromPublicCatalog, rowsToProducts } from "../catalog/productMapper";

/**
 * Catálogo de la tienda. Se pide a /api/catalog (el servidor lee la hoja de
 * Google y publica solo los productos disponibles); index.html lo precarga
 * para que llegue a la vez que el código de la web.
 */
export async function fetchCatalog({ signal } = {}) {
  const res = await fetch("/api/catalog", { signal });
  if (!res.ok) throw new Error(`No se pudo cargar el catálogo (HTTP ${res.status}).`);
  return rowsToProducts(fromPublicCatalog(await res.json()));
}

/** Descarga y normaliza los productos disponibles. */
export default function useProducts() {
  const [state, setState] = useState({
    status: "loading",
    products: [],
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchCatalog({ signal: controller.signal })
      .then((products) => {
        setState({ status: "success", products, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("Error al cargar los productos:", error);
        setState({ status: "error", products: [], error });
      });

    return () => controller.abort();
  }, [attempt]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, status: "loading", error: null }));
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, reload };
}
