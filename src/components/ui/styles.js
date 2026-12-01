// Clases compartidas de botones y enlaces, para que todos los componentes
// usen el mismo aspecto (tamaño, radio, foco y colores).

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2";

const base = `inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${focus}`;

/** Tamaños: sm (36 px), md (40 px), lg (48 px). */
const SIZES = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

const VARIANTS = {
  // Acción principal: casi negro, como el logo.
  primary: "bg-ink-900 text-white hover:bg-ink-700",
  // Acción secundaria: borde fino sobre blanco.
  secondary: "border border-ink-300 bg-white text-ink-900 hover:border-ink-900",
  // Pedir o preguntar por WhatsApp.
  whatsapp: "bg-whatsapp text-white hover:bg-whatsapp-dark",
  // Sobre fondos oscuros.
  inverse: "bg-white text-ink-900 hover:bg-ink-100 focus-visible:outline-white",
  ghostInverse:
    "border border-white/25 text-white hover:border-white/60 hover:bg-white/5 focus-visible:outline-white",
};

/** Clases de un botón (o enlace con aspecto de botón). */
export function button(variant = "primary", size = "md") {
  return `${base} ${SIZES[size]} ${VARIANTS[variant]}`;
}

/** Enlace de texto destacado («Ver todo →»). */
export const textLink = `inline-flex items-center gap-1 rounded text-sm font-semibold text-ink-900 underline decoration-ink-300 underline-offset-4 transition hover:decoration-ink-900 ${focus}`;

/** Botón redondo de icono (cerrar, etc.). */
export const iconButton = `inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ink-700 transition hover:bg-ink-100 ${focus}`;
