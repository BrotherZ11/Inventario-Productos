import { useEffect, useRef } from "react";
import Link from "../ui/Link";
import Scroller from "../ui/Scroller";
import { SparklesIcon, TrophyIcon } from "../ui/icons";

const chipBase =
  "inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2";
const chipIdle =
  "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50";
const chipActive = "border border-slate-900 bg-slate-900 text-white";

/**
 * Barra de secciones y categorías. `active` identifica la entrada actual:
 * "top", "new", "all" o el nombre de una categoría.
 */
export default function CategoryNav({ categories, active }) {
  const scrollerRef = useRef(null);

  // Mantener visible la entrada activa (sin mover la página).
  useEffect(() => {
    const el = scrollerRef.current;
    const chip = el?.querySelector('[aria-current="page"]');
    if (!el || !chip) return;
    const left = chip.offsetLeft - el.offsetLeft;
    const right = left + chip.offsetWidth;
    if (left < el.scrollLeft || right > el.scrollLeft + el.clientWidth) {
      el.scrollTo({
        left: left - (el.clientWidth - chip.offsetWidth) / 2,
        behavior: "smooth",
      });
    }
  }, [active]);

  const items = [
    { key: "top", label: "Productos Top", to: { view: "top" }, icon: TrophyIcon },
    { key: "new", label: "Novedades", to: { view: "new" }, icon: SparklesIcon },
    { key: "all", label: "Todo", to: { view: "all" } },
    ...categories.map((c) => ({ key: c.name, label: c.name, to: { cat: c.name } })),
  ];

  return (
    <nav aria-label="Secciones y categorías" className="-mx-4 sm:mx-0">
      <Scroller scrollerRef={scrollerRef} as="ul" className="gap-2 px-4 py-3 sm:px-0.5">
        {items.map(({ key, label, to, icon: Icon }) => {
          const isActive = key === active;
          return (
            <li key={key} className="shrink-0 snap-start">
              <Link
                to={to}
                aria-current={isActive ? "page" : undefined}
                className={`${chipBase} ${isActive ? chipActive : chipIdle}`}
              >
                {Icon && (
                  <Icon
                    className={`size-4 ${isActive ? "text-brand-300" : "text-brand-600"}`}
                  />
                )}
                {label}
              </Link>
            </li>
          );
        })}
      </Scroller>
    </nav>
  );
}
