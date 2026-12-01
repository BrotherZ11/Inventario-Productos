import { useState } from "react";
import { ImageIcon } from "../ui/icons";

/** Imagen con carga diferida y marcador de posición si falta o falla. */
export default function ProductImage({
  src,
  alt,
  className = "",
  eager = false,
  ...props
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className="@container flex size-full flex-col items-center justify-center gap-1.5 rounded-lg bg-slate-50 text-slate-400"
      >
        <ImageIcon className="size-1/3 max-h-10 max-w-10 opacity-70" />
        <span className="hidden text-xs @[8rem]:inline">Imagen no disponible</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
      {...props}
    />
  );
}
