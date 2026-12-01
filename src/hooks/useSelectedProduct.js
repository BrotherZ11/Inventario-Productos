import { useCallback, useEffect, useState } from "react";
import {
  clearSharedProductId,
  getSharedProductId,
  pushSharedProductId,
} from "../lib/shareUrl";

/**
 * Id del producto abierto, sincronizado con `?shared=<id>` en la URL.
 * Permite abrir fichas desde enlaces compartidos y cerrarlas con "atrás".
 */
export default function useSelectedProduct() {
  const [selectedId, setSelectedId] = useState(getSharedProductId);

  useEffect(() => {
    const onPopState = () => setSelectedId(getSharedProductId());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openProduct = useCallback((id) => {
    setSelectedId(String(id));
    pushSharedProductId(id);
  }, []);

  const closeProduct = useCallback(() => {
    setSelectedId(null);
    // Si la ficha se abrió desde la app, volvemos atrás en el historial;
    // si se llegó por un enlace compartido, solo limpiamos la URL.
    if (window.history.state?.productId) window.history.back();
    else clearSharedProductId();
  }, []);

  return { selectedId, openProduct, closeProduct };
}
