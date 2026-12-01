import { useEffect, useRef } from "react";
import { loadGoogleIdentity, userFromCredential } from "../../lib/googleIdentity";

export default function GoogleSignInButton({ clientId, onLogin }) {
  const containerRef = useRef(null);
  // Guardamos el callback en un ref para no reinicializar Google en cada render.
  const onLoginRef = useRef(onLogin);
  useEffect(() => {
    onLoginRef.current = onLogin;
  }, [onLogin]);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    loadGoogleIdentity()
      .then((google) => {
        if (cancelled || !containerRef.current) return;
        google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) => {
            try {
              onLoginRef.current(userFromCredential(credential));
            } catch (error) {
              console.error("No se pudo leer la credencial de Google", error);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        const compact = window.matchMedia("(max-width: 639px)").matches;
        google.accounts.id.renderButton(containerRef.current, {
          // En móvil, solo el icono de Google para no ocupar otra fila.
          type: compact ? "icon" : "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "signin",
          locale: "es",
        });
      })
      .catch((error) => console.error(error));

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (!clientId) return null;

  return <div ref={containerRef} className="flex min-h-10 items-center" />;
}
