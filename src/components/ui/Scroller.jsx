import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const arrowClass =
  "absolute top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-900 shadow-[0_2px_8px_rgb(16_15_14/0.08)] transition hover:border-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 md:inline-flex";

/**
 * Fila con scroll horizontal: en móvil se desliza con el dedo; en escritorio
 * aparecen flechas y un degradado cuando hay más contenido a los lados.
 * `fade` es el color del fondo sobre el que se dibuja el degradado.
 */
export default function Scroller({
  children,
  as: Tag = "div",
  className = "",
  fade = "from-white",
  label,
  scrollerRef: externalRef,
  ...props
}) {
  const innerRef = useRef(null);
  const ref = externalRef ?? innerRef;
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const el = ref.current;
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
    for (const child of el.children) observer.observe(child);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [ref, children]);

  const scrollByPage = (direction) => {
    const el = ref.current;
    el?.scrollBy({
      left: direction * Math.max(200, el.clientWidth * 0.8),
      behavior: "smooth",
    });
  };

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-linear-to-r ${fade} to-transparent transition-opacity ${edges.left ? "opacity-100" : "opacity-0"}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-linear-to-l ${fade} to-transparent transition-opacity ${edges.right ? "opacity-100" : "opacity-0"}`}
      />
      {edges.left && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => scrollByPage(-1)}
          className={`${arrowClass} left-0 -translate-x-1/3`}
        >
          <ChevronLeftIcon className="size-5" />
        </button>
      )}

      <Tag
        ref={ref}
        aria-label={label}
        className={`no-scrollbar flex snap-x scroll-px-4 overflow-x-auto overscroll-x-contain ${className}`}
        {...props}
      >
        {children}
      </Tag>

      {edges.right && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => scrollByPage(1)}
          className={`${arrowClass} right-0 translate-x-1/3`}
        >
          <ChevronRightIcon className="size-5" />
        </button>
      )}
    </div>
  );
}
