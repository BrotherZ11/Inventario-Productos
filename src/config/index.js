// Configuración de la aplicación. Los valores sensibles al entorno se leen de
// variables VITE_* (ver .env.example).
const env = import.meta.env;

export const SHEET_ID = env.VITE_SHEET_ID ?? "";
export const SHEET_NAME = env.VITE_SHEET_NAME ?? "";
export const GOOGLE_CLIENT_ID = env.VITE_GOOGLE_CLIENT_ID ?? "";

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

export const PRODUCTS_PER_PAGE = 20;
export const NEW_ARRIVALS_COUNT = 20;
