// Configuración de la aplicación. Los valores sensibles al entorno se leen de
// variables VITE_* (ver .env.example).
//
// IMPORTANTE: cada variable se lee por su nombre completo
// (import.meta.import.meta.env.VITE_X). Si se usara el objeto import.meta.env entero, Vite
// metería en el código público TODAS las variables VITE_* del entorno. El ID
// de la hoja de Google solo lo usa el servidor (SHEET_ID, sin VITE_).
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";

/** Nombre de la tienda (cabecera, pie y título de la pestaña). */
export const STORE_NAME = import.meta.env.VITE_STORE_NAME || "Caza Ofertas";

/**
 * Normaliza un teléfono al formato que exige wa.me (solo dígitos, con prefijo
 * de país). Un número español de 9 cifras sin prefijo recibe el "34".
 */
export function toWhatsAppNumber(phone) {
  const digits = String(phone ?? "")
    .replace(/\D/g, "")
    .replace(/^00/, "");
  return digits.length === 9 ? `34${digits}` : digits;
}

/** Número de WhatsApp al que se envían las consultas. */
export const WHATSAPP_PHONE = toWhatsAppNumber(
  import.meta.env.VITE_WHATSAPP_PHONE || "34633869448",
);

/** Productos por página en los listados (divisible entre 2, 3 y 4 columnas). */
export const PRODUCTS_PER_PAGE = 24;

/** Productos que se muestran en cada carrusel de la portada. */
export const RAIL_SIZE = 12;

/** Enlace de WhatsApp con un mensaje ya escrito. */
export function whatsappLink(message) {
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${WHATSAPP_PHONE}${text}`;
}

/**
 * Datos del titular para el aviso legal (LSSI-CE) y la política de privacidad
 * (RGPD). Se configuran en Vercel → Settings → Environment Variables.
 */
export const LEGAL = {
  owner: import.meta.env.VITE_LEGAL_OWNER ?? "",
  nif: import.meta.env.VITE_LEGAL_NIF ?? "",
  address: import.meta.env.VITE_LEGAL_ADDRESS ?? "",
  email: import.meta.env.VITE_LEGAL_EMAIL ?? "",
};

/** Google AdSense (opcional): "ca-pub-…" y el id del bloque de anuncios. */
export const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT ?? "";
export const ADSENSE_SLOT = import.meta.env.VITE_ADSENSE_SLOT ?? "";
export const ADS_ENABLED =
  /^ca-pub-\d+$/.test(ADSENSE_CLIENT) && /^\d+$/.test(ADSENSE_SLOT);
