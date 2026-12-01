import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { buildUrl, parseLocation } from "../lib/route";

const readRoute = () =>
  parseLocation(
    window.location.pathname,
    window.location.search,
    window.location.hash,
    window.history.state?.background ?? null,
  );

const currentUrl = () => `${window.location.pathname}${window.location.search}`;

/**
 * Navegación de la tienda sincronizada con la URL (sin recargar la página).
 * Cada cambio de vista añade una entrada al historial y guarda la posición
 * de scroll, que se restaura al volver atrás.
 *
 * Las fichas de producto tienen su propia URL (/producto/…) pero se abren
 * encima de la página actual, que se guarda en el historial (`background`).
 */
export default function useRoute() {
  const [route, setRoute] = useState(readRoute);
  const pendingScroll = useRef(null);
  const currentRoute = useRef(route);

  useEffect(() => {
    if ("scrollRestoration" in window.history)
      window.history.scrollRestoration = "manual";

    // Enlaces antiguos (/?shared=…, /?cat=…) → URL nueva, sin recargar.
    const canonical = buildUrl(currentRoute.current);
    if (canonical !== currentUrl() && !currentRoute.current.notFound) {
      window.history.replaceState(window.history.state, "", canonical);
    }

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
      const url = buildUrl(next);
      const background = next.product
        ? { ...next, product: null, productSlug: undefined }
        : null;
      if (replace) {
        window.history.replaceState(
          { ...window.history.state, productEntry, background },
          "",
          url,
        );
      } else {
        // Recordamos dónde estaba el usuario para devolverle ahí con "atrás".
        window.history.replaceState(
          { ...window.history.state, scrollY: window.scrollY },
          "",
        );
        window.history.pushState({ productEntry, background }, "", url);
      }
      if (scroll) pendingScroll.current = 0;
      setRoute(next);
    },
    [],
  );

  /** Abre la ficha de un producto (`slug` es su nombre para la URL). */
  const openProduct = useCallback(
    (id, slug) => {
      const current = currentRoute.current;
      // Si ya hay una ficha abierta (p. ej. un producto relacionado), se
      // sustituye para que "atrás" cierre directamente la ficha.
      const alreadyOpen = Boolean(current.product) && window.history.state?.productEntry;
      navigate(
        { ...current, product: String(id), productSlug: slug },
        { scroll: false, replace: alreadyOpen, productEntry: true },
      );
    },
    [navigate],
  );

  const closeProduct = useCallback(() => {
    // Si la ficha se abrió desde la tienda, volvemos atrás en el historial; si
    // se llegó por un enlace directo, se muestra la página de debajo (portada).
    if (window.history.state?.productEntry) {
      window.history.back();
    } else {
      navigate(
        { ...currentRoute.current, product: null, productSlug: undefined },
        { replace: true, scroll: false },
      );
    }
  }, [navigate]);

  /** Corrige la URL sin crear una entrada en el historial (p. ej. añadir el slug). */
  const replaceUrl = useCallback((url) => {
    if (url !== currentUrl()) window.history.replaceState(window.history.state, "", url);
  }, []);

  return { route, navigate, openProduct, closeProduct, replaceUrl };
}

function sameExceptProduct(a, b) {
  const strip = (r) => ({ ...r, product: null, productSlug: undefined });
  return buildUrl(strip(a)) === buildUrl(strip(b));
}
