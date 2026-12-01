import { useState } from "react";
import { ImageIcon } from "../ui/icons";

/** Imagen con carga diferida y marcador de posición si falta o falla. */
export default function ProductImage({ src, alt, className = "", ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-1 text-slate-400">
        <ImageIcon className="size-10 opacity-60" />
        <span className="text-xs">Sin imagen</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
      {...props}
    />
  );
}
