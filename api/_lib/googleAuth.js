// Acceso a una hoja de Google PRIVADA mediante una cuenta de servicio.
//
// Si están configuradas GOOGLE_SERVICE_ACCOUNT_EMAIL y
// GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY, el servidor lee la hoja con la API de
// Google Sheets y la hoja puede dejar de ser pública (basta con compartirla,
// como lector, con el correo de la cuenta de servicio). Sin ellas se usa el
// acceso público de siempre («cualquier persona con el enlace»).
import { createSign } from "node:crypto";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";

let cachedToken = null; // { token, expiresAt }

/** Credenciales de la cuenta de servicio, o null si no están configuradas. */
export function serviceAccountFromEnv(env = process.env) {
  const email = env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  // En Vercel la clave suele pegarse con "\n" literales en lugar de saltos.
  const key = env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  return email && key ? { email, key } : null;
}

const base64url = (value) =>
  Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString(
    "base64url",
  );

/** JWT firmado (RS256) para pedir un token de acceso a Google. */
export function createSignedJwt({ email, key }, now = Math.floor(Date.now() / 1000)) {
  const header = base64url({ alg: "RS256", typ: "JWT" });
  const claims = base64url({
    iss: email,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  });
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  return `${header}.${claims}.${signer.sign(key, "base64url")}`;
}

/** Token de acceso de solo lectura (se reutiliza hasta poco antes de caducar). */
export async function getAccessToken(account) {
  if (cachedToken && Date.now() < cachedToken.expiresAt) return cachedToken.token;
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: createSignedJwt(account),
    }),
  });
  if (!res.ok) {
    throw new Error(`Google rechazó la cuenta de servicio (HTTP ${res.status}).`);
  }
  const { access_token: token, expires_in: seconds = 3600 } = await res.json();
  cachedToken = { token, expiresAt: Date.now() + (seconds - 300) * 1000 };
  return token;
}
