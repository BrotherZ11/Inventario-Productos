import { useEffect, useRef } from "react";
import Link from "../ui/Link";
import Scroller from "../ui/Scroller";

const tabBase =
  "relative inline-flex h-12 shrink-0 snap-start items-center px-3 text-sm whitespace-nowrap transition focus-visible:outline-2 focus-visible:-outline-offset-2 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:transition";
const tabIdle = "font-medium text-ink-600 hover:text-ink-950 after:bg-transparent";
const tabActive = "font-semibold text-ink-950 after:bg-ink-950";

/**
 * Barra de secciones y categorías, a todo el ancho bajo la cabecera, con
 * pestañas de texto. `active` identifica la entrada actual: "top", "new",
 * "all" o el nombre de una categoría.
 */
export default function CategoryNav({ categories, active }) {
  const scrollerRef = useRef(null);

  // Mantener visible la entrada activa (sin mover la página).
  useEffect(() => {
    const el = scrollerRef.current;
    const tab = el?.querySelector('[aria-current="page"]');
    if (!el || !tab) return;
    const left = tab.offsetLeft - el.offsetLeft;
    const right = left + tab.offsetWidth;
    if (left < el.scrollLeft || right > el.scrollLeft + el.clientWidth) {
      el.scrollTo({
        left: left - (el.clientWidth - tab.offsetWidth) / 2,
        behavior: "smooth",
      });
    }
  }, [active]);

  const sections = [
    { key: "top", label: "Productos Top", to: { view: "top" } },
    { key: "new", label: "Novedades", to: { view: "new" } },
    { key: "all", label: "Todo", to: { view: "all" } },
  ];

  const renderTab = ({ key, label, to }) => {
    const isActive = key === active;
    return (
      <li key={key} className="shrink-0 snap-start">
        <Link
          to={to}
          aria-current={isActive ? "page" : undefined}
          className={`${tabBase} ${isActive ? tabActive : tabIdle}`}
        >
          {label}
        </Link>
      </li>
    );
  };

  return (
    <nav aria-label="Secciones y categorías" className="border-b border-ink-200 bg-white">
      <div className="mx-auto max-w-7xl sm:px-3 lg:px-5">
        <Scroller scrollerRef={scrollerRef} as="ul" className="items-center px-1 sm:px-0">
          {sections.map(renderTab)}
          <li aria-hidden="true" className="mx-2 h-5 w-px shrink-0 bg-ink-200" />
          {categories.map((c) =>
            renderTab({ key: c.name, label: c.name, to: { cat: c.name } }),
          )}
        </Scroller>
      </div>
    </nav>
  );
}
