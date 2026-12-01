import { useState } from "react";
import { productImageSources } from "../../lib/images";
import { ImageIcon } from "../ui/icons";

/**
 * Foto de producto con carga diferida, al tamaño justo para su uso
 * (`variant`: "thumb", "card" o "large", ver lib/images.js) y con marcador de
 * posición si falta. Si la versión reducida fallara, se prueba la original.
 */
export default function ProductImage({
  src,
  alt,
  className = "",
  eager = false,
  variant = "card",
  ...props
}) {
  // Fallos de esta foto: 1 = la reducida falló (se usa la original), 2 = ninguna carga.
  const [failure, setFailure] = useState({ src: null, count: 0 });
  const failures = failure.src === src ? failure.count : 0;

  if (!src || failures >= 2) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className="@container flex size-full flex-col items-center justify-center gap-1.5 rounded-lg bg-ink-50 text-ink-400"
      >
        <ImageIcon className="size-1/3 max-h-10 max-w-10 opacity-70" />
        <span className="hidden text-xs @[8rem]:inline">Imagen no disponible</span>
      </div>
    );
  }

  const sources = failures === 0 ? productImageSources(src, variant) : { src };

  return (
    <img
      src={sources.src}
      srcSet={sources.srcSet}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailure({ src, count: failures + 1 })}
      className={className}
      {...props}
    />
  );
}
