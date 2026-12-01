import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { buildSearch, parseRoute } from "../lib/route";

const readRoute = () => parseRoute(window.location.search, window.location.hash);

/**
 * Navegación de la tienda sincronizada con la URL (sin recargar la página).
 * Cada cambio de vista añade una entrada al historial y guarda la posición
 * de scroll, que se restaura al volver atrás.
 */
export default function useRoute() {
  const [route, setRoute] = useState(readRoute);
  const pendingScroll = useRef(null);
  const currentRoute = useRef(route);

  useEffect(() => {
    if ("scrollRestoration" in window.history)
      window.history.scrollRestoration = "manual";

    const onPopState = (event) => {
      const next = readRoute();
      // Abrir o cerrar una ficha no mueve la página.
      if (!sameExceptProduct(currentRoute.current, next)) {
        pendingScroll.current = event.state?.scrollY ?? 0;
      }
      setRoute(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useLayoutEffect(() => {
    currentRoute.current = route;
    if (pendingScroll.current === null) return;
    window.scrollTo({ top: pendingScroll.current, behavior: "instant" });
    pendingScroll.current = null;
  }, [route]);

  /**
   * @param {import("../lib/route").Route} next
   * @param {{ replace?: boolean, scroll?: boolean, productEntry?: boolean }} options
   */
  const navigate = useCallback(
    (next, { replace = false, scroll = true, productEntry = false } = {}) => {
      const url = `${window.location.pathname}${buildSearch(next)}`;
      if (replace) {
        window.history.replaceState({ ...window.history.state, productEntry }, "", url);
      } else {
        // Recordamos dónde estaba el usuario para devolverle ahí con "atrás".
        window.history.replaceState(
          { ...window.history.state, scrollY: window.scrollY },
          "",
        );
        window.history.pushState({ productEntry }, "", url);
      }
      if (scroll) pendingScroll.current = 0;
      setRoute(next);
    },
    [],
  );

  const openProduct = useCallback(
    (id, { replace = false } = {}) => {
      const current = readRoute();
      // Si ya hay una ficha abierta (p. ej. un producto relacionado), se
      // sustituye para que "atrás" cierre directamente la ficha.
      const alreadyOpen = Boolean(current.product) && window.history.state?.productEntry;
      navigate(
        { ...current, product: String(id) },
        { scroll: false, replace: replace || alreadyOpen, productEntry: true },
      );
    },
    [navigate],
  );

  const closeProduct = useCallback(() => {
    // Si la ficha se abrió desde la tienda, volvemos atrás en el historial; si
    // se llegó por un enlace compartido, solo se limpia la URL.
    if (window.history.state?.productEntry) {
      window.history.back();
    } else {
      navigate({ ...readRoute(), product: null }, { replace: true, scroll: false });
    }
  }, [navigate]);

  return { route, navigate, openProduct, closeProduct };
}

function sameExceptProduct(a, b) {
  return buildSearch({ ...a, product: null }) === buildSearch({ ...b, product: null });
}
