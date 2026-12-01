import { useEffect, useRef, useState } from "react";
import { CheckIcon, LinkIcon, ShareIcon } from "../ui/icons";

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

const itemClass =
  "flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50 focus-visible:bg-slate-100 focus-visible:outline-none";

/**
 * Botón "Compartir": usa la hoja nativa del sistema si existe (móvil) y,
 * si no, un menú con WhatsApp, X, Facebook y copiar enlace.
 */
export default function ShareMenu({ title, url }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);
  const copiedTimer = useRef(null);

  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        // Cierra solo el menú, no la ficha.
        e.stopPropagation();
        e.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    const node = containerRef.current;
    node?.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      node?.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: title, url });
      } catch {
        // El usuario canceló: no hay nada que hacer.
      }
      return;
    }
    setOpen((o) => !o);
  }

  async function handleCopy() {
    setOpen(false);
    try {
      await copyToClipboard(url);
      setCopied(true);
      clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("No se pudo copiar el enlace", error);
    }
  }

  const openExternal = (href) => {
    window.open(href, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  const message = `${title} - ${url}`;
  const targets = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(message)}` },
    {
      label: "X (Twitter)",
      href: `https://x.com/intent/post?text=${encodeURIComponent(message)}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
  ];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleShare}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        {copied ? (
          <CheckIcon className="size-4 text-emerald-600" />
        ) : (
          <ShareIcon className="size-4" />
        )}
        <span aria-live="polite">{copied ? "Enlace copiado" : "Compartir"}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Opciones para compartir"
          className="absolute bottom-full left-0 z-20 mb-2 w-56 animate-fade-in overflow-hidden rounded-xl border border-slate-100 bg-white py-1 shadow-xl sm:top-full sm:bottom-auto sm:mt-2 sm:mb-0"
        >
          {targets.map((t) => (
            <button
              key={t.label}
              type="button"
              role="menuitem"
              onClick={() => openExternal(t.href)}
              className={itemClass}
            >
              {t.label}
            </button>
          ))}
          <div className="my-1 h-px bg-slate-100" />
          <button
            type="button"
            role="menuitem"
            onClick={handleCopy}
            className={itemClass}
          >
            <LinkIcon className="size-4" />
            Copiar enlace
          </button>
        </div>
      )}
    </div>
  );
}
