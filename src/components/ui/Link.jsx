import useNavigation from "../../hooks/useNavigation";
import { buildSearch, makeRoute } from "../../lib/route";

/**
 * Enlace interno de la tienda: es un <a> real (se puede abrir en otra
 * pestaña o copiar), pero el clic normal navega sin recargar la página.
 * `to` son los cambios respecto a la portada (p. ej. `{ cat: "Coche" }`).
 */
export default function Link({ to, replace = false, onClick, children, ...props }) {
  const { navigate } = useNavigation();
  const route = makeRoute(to);
  const href = `${window.location.pathname}${buildSearch(route)}`;

  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey
        ) {
          return;
        }
        e.preventDefault();
        navigate(route, { replace });
      }}
      {...props}
    >
      {children}
    </a>
  );
}
