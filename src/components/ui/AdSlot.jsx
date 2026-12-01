import { useEffect, useRef } from "react";
import { ADS_ENABLED, ADSENSE_CLIENT, ADSENSE_SLOT } from "../../config";

let scriptRequested = false;

function loadAdSense() {
  if (scriptRequested) return;
  scriptRequested = true;
  const script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  document.head.appendChild(script);
}

/**
 * Bloque de anuncio de Google AdSense. Solo se muestra si están configurados
 * VITE_ADSENSE_CLIENT y VITE_ADSENSE_SLOT. Reserva su altura para que la
 * página no "salte" al cargar el anuncio.
 */
export default function AdSlot({ className = "" }) {
  const insRef = useRef(null);

  useEffect(() => {
    if (!ADS_ENABLED || !insRef.current) return;
    loadAdSense();
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.warn("AdSense no pudo mostrar el anuncio", error);
    }
  }, []);

  if (!ADS_ENABLED) return null;

  return (
    <aside aria-label="Publicidad" className={`my-10 ${className}`}>
      <p className="mb-1 text-center text-[0.6875rem] tracking-wide text-slate-400 uppercase">
        Publicidad
      </p>
      <div className="flex min-h-[120px] items-center justify-center overflow-hidden rounded-xl bg-white">
        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={ADSENSE_SLOT}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
