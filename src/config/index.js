// Configuración de la aplicación. Los valores sensibles al entorno se leen de
// variables VITE_* (ver .env.example).
const env = import.meta.env;

export const SHEET_ID = env.VITE_SHEET_ID ?? "";
export const SHEET_NAME = env.VITE_SHEET_NAME ?? "";
export const GOOGLE_CLIENT_ID = env.VITE_GOOGLE_CLIENT_ID ?? "";

/** Nombre de la tienda (cabecera, pie y título de la pestaña). */
export const STORE_NAME = env.VITE_STORE_NAME || "Caza Ofertas";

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
export const WHATSAPP_PHONE = toWhatsAppNumber(env.VITE_WHATSAPP_PHONE || "34633869448");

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
  owner: env.VITE_LEGAL_OWNER ?? "",
  nif: env.VITE_LEGAL_NIF ?? "",
  address: env.VITE_LEGAL_ADDRESS ?? "",
  email: env.VITE_LEGAL_EMAIL ?? "",
};

/** Google AdSense (opcional): "ca-pub-…" y el id del bloque de anuncios. */
export const ADSENSE_CLIENT = env.VITE_ADSENSE_CLIENT ?? "";
export const ADSENSE_SLOT = env.VITE_ADSENSE_SLOT ?? "";
export const ADS_ENABLED =
  /^ca-pub-\d+$/.test(ADSENSE_CLIENT) && /^\d+$/.test(ADSENSE_SLOT);
