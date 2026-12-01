import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../ui/icons";

const arrowClass =
  "absolute top-1/2 z-20 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:scale-110 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 md:inline-flex";

/** Carrusel horizontal de categorías con flechas (escritorio) y teclado. */
export default function CategoryNav({ categories, selected, onSelect }) {
  const scrollerRef = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const update = () => {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setEdges({
        left: scrollLeft > 1,
        right: scrollLeft + clientWidth < scrollWidth - 1,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [categories]);

  // Desplaza solo el carrusel (nunca la página) para mostrar un chip.
  // `scrollIntoView` movería también la ventana e interrumpiría otros scrolls.
  const revealChip = (chip, align = "nearest") => {
    const el = scrollerRef.current;
    if (!el || !chip) return;
    const chipLeft = chip.offsetLeft - el.offsetLeft;
    const chipRight = chipLeft + chip.offsetWidth;
    let left = null;
    if (align === "center") left = chipLeft - (el.clientWidth - chip.offsetWidth) / 2;
    else if (chipLeft < el.scrollLeft) left = chipLeft - 16;
    else if (chipRight > el.scrollLeft + el.clientWidth) {
      left = chipRight - el.clientWidth + 16;
    }
    if (left !== null) el.scrollTo({ left, behavior: "smooth" });
  };

  // Mantener visible la categoría activa (p. ej. al volver al inicio).
  useEffect(() => {
    revealChip(scrollerRef.current?.querySelector('[aria-pressed="true"]'));
  }, [selected]);

  const scrollByPage = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(160, el.clientWidth * 0.6),
      behavior: "smooth",
    });
  };

  const focusChip = (index) => {
    const chips = scrollerRef.current?.querySelectorAll("button");
    const chip = chips?.[Math.max(0, Math.min(index, chips.length - 1))];
    chip?.focus({ preventScroll: true });
    revealChip(chip, "center");
  };

  const onKeyDown = (e, index) => {
    const moves = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: categories.length - 1,
    };
    if (e.key in moves) {
      e.preventDefault();
      focusChip(moves[e.key]);
    }
  };

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-linear-to-r from-slate-50 to-transparent transition-opacity ${edges.left ? "opacity-100" : "opacity-0"}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-linear-to-l from-slate-50 to-transparent transition-opacity ${edges.right ? "opacity-100" : "opacity-0"}`}
      />

      {edges.left && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => scrollByPage(-1)}
          className={`${arrowClass} left-0 -translate-x-1/2`}
        >
          <ChevronLeftIcon className="size-4" />
        </button>
      )}

      <nav aria-label="Categorías">
        <div
          ref={scrollerRef}
          className="no-scrollbar flex snap-x gap-2.5 overflow-x-auto scroll-smooth px-1 py-3"
        >
          {categories.map((category, index) => {
            const active = category === selected;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelect(category)}
                onKeyDown={(e) => onKeyDown(e, index)}
                aria-pressed={active}
                className={`shrink-0 snap-start rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:px-5 sm:py-2.5 ${
                  active
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </nav>

      {edges.right && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => scrollByPage(1)}
          className={`${arrowClass} right-0 translate-x-1/2`}
        >
          <ChevronRightIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
