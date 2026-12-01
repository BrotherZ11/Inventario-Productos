const GSI_SRC = "https://accounts.google.com/gsi/client";

let loader = null;

/** Carga (una sola vez) la librería Google Identity Services. */
export function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);

  loader ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GSI_SRC;
    script.async = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => {
      loader = null;
      script.remove();
      reject(new Error("No se pudo cargar Google Sign-In."));
    };
    document.head.appendChild(script);
  });

  return loader;
}

/** Decodifica el payload de un JWT (sin verificar la firma). */
export function decodeJwtPayload(token) {
  const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** Extrae los datos públicos del usuario de la credencial de Google. */
export function userFromCredential(credential) {
  const { sub, email, name, picture } = decodeJwtPayload(credential);
  return { sub, email, name, picture };
}

export function disableGoogleAutoSelect() {
  window.google?.accounts?.id?.disableAutoSelect();
}
