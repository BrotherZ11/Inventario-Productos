import { useEffect, useMemo, useState } from "react";
import { STORE_NAME } from "../config";
import {
  PROMO_LABELS,
  getDailyPicks,
  promoCaption,
  promoSummary,
} from "../catalog/dailyPicks";
import useLocalStorage from "../hooks/useLocalStorage";
import { buildProductShareUrl, siteOrigin } from "../lib/route";
import { renderPromoImage } from "../lib/promoImage";
import { ErrorState } from "../components/ui/States";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ShareIcon,
} from "../components/ui/icons";
import { button, iconButton } from "../components/ui/styles";

const DONE_KEY = "promo_published";
const KEEP_DAYS = 14;

const isoDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

function addDays(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Botón que muestra «¡Copiado!» un momento tras pulsarlo. */
function CopyButton({ text, label = "Copiar texto", variant = "secondary" }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }
      }}
      className={button(variant, "sm")}
    >
      {copied ? <CheckIcon className="size-4" /> : null}
      {copied ? "¡Copiado!" : label}
    </button>
  );
}

/** Una publicación: imagen generada, texto y botones para compartir. */
function PromoCard({ product, kind, done, onToggleDone }) {
  const url = buildProductShareUrl(product);
  const caption = promoCaption(product, kind, url);
  const [image, setImage] = useState({ status: "loading", file: null, url: null });

  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;
    renderPromoImage(product, {
      label: PROMO_LABELS[kind],
      accent: kind === "deal",
      storeName: STORE_NAME,
    })
      .then((file) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(file);
        setImage({ status: "ready", file, url: objectUrl });
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) setImage({ status: "error", file: null, url: null });
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [product, kind]);

  const canShareFile =
    image.file && typeof navigator.canShare === "function"
      ? navigator.canShare({ files: [image.file] })
      : false;

  async function share() {
    // Algunas apps ignoran el texto al compartir una imagen: se deja copiado
    // para pegarlo si no aparece.
    await copyText(caption);
    try {
      await navigator.share({ files: [image.file], text: caption });
    } catch (error) {
      if (error.name !== "AbortError") console.error(error);
    }
  }

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-xl border border-ink-200 bg-white transition ${
        done ? "opacity-50" : ""
      }`}
    >
      <div className="aspect-[4/5] bg-ink-100">
        {image.status === "ready" && (
          <img src={image.url} alt="" className="size-full object-contain" />
        )}
        {image.status === "loading" && <div className="size-full animate-pulse" />}
        {image.status === "error" && (
          <p className="flex size-full items-center justify-center p-6 text-center text-sm text-ink-600">
            No se pudo generar la imagen. Comparte el texto: WhatsApp mostrará la vista
            previa del enlace.
          </p>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <details className="text-sm text-ink-700">
          <summary className="cursor-pointer font-medium text-ink-950">
            {product.shortTitle}
          </summary>
          <pre className="mt-2 font-sans text-[0.8125rem] leading-relaxed whitespace-pre-wrap">
            {caption}
          </pre>
        </details>
        <div className="mt-auto flex flex-wrap gap-2">
          {canShareFile ? (
            <button type="button" onClick={share} className={button("whatsapp", "sm")}>
              <ShareIcon className="size-4" />
              Compartir
            </button>
          ) : (
            image.url && (
              <a
                href={image.url}
                download={`${kind}-${product.id}.png`}
                className={button("primary", "sm")}
              >
                Descargar imagen
              </a>
            )
          )}
          <CopyButton text={caption} />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-700">
          <input
            type="checkbox"
            checked={done}
            onChange={onToggleDone}
            className="size-4 accent-ink-900"
          />
          Publicado
        </label>
      </div>
    </article>
  );
}

function Section({ title, description, children }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold tracking-tight text-ink-950">{title}</h2>
      {description && <p className="mt-1 text-sm text-ink-600">{description}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

/**
 * /difundir: publicaciones del día para el canal y los estados de WhatsApp.
 * No está enlazada desde la tienda ni se indexa; solo usa datos públicos.
 */
export default function PromoPage({ products, status, error, onRetry }) {
  const [offset, setOffset] = useState(0);
  const date = useMemo(() => addDays(offset), [offset]);
  const day = isoDay(date);
  const picks = useMemo(() => getDailyPicks(products, date), [products, date]);
  const [published, setPublished] = useLocalStorage(DONE_KEY, {});
  const doneToday = new Set(published?.[day] ?? []);

  function toggleDone(id) {
    setPublished((prev) => {
      const all = prev && typeof prev === "object" ? prev : {};
      const ids = new Set(all[day] ?? []);
      if (ids.has(id)) ids.delete(id);
      else ids.add(id);
      const oldest = isoDay(addDays(-KEEP_DAYS));
      const kept = Object.fromEntries(
        Object.entries(all).filter(([d]) => d >= oldest && d !== day),
      );
      return { ...kept, [day]: [...ids] };
    });
  }

  if (status === "error") {
    return (
      <div className="mt-6">
        <ErrorState message={error?.message} onRetry={onRetry} />
      </div>
    );
  }

  const label = date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const summary = picks.deal
    ? promoSummary(picks, date, buildProductShareUrl, `${siteOrigin()}/`)
    : "";
  const card = (product, kind) => (
    <PromoCard
      key={`${kind}-${product.id}`}
      product={product}
      kind={kind}
      done={doneToday.has(product.id)}
      onToggleDone={() => toggleDone(product.id)}
    />
  );

  return (
    <div className="pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-brand-600 uppercase">
            Canal y estados de WhatsApp
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">
            Publicaciones del día
          </h1>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-ink-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setOffset((o) => o - 1)}
            aria-label="Día anterior"
            className={iconButton}
          >
            <ChevronLeftIcon className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setOffset(0)}
            className="min-w-44 px-2 text-sm font-semibold text-ink-950 first-letter:uppercase"
          >
            {offset === 0 ? `Hoy, ${label}` : label}
          </button>
          <button
            type="button"
            onClick={() => setOffset((o) => o + 1)}
            aria-label="Día siguiente"
            className={iconButton}
          >
            <ChevronRightIcon className="size-5" />
          </button>
        </div>
      </div>

      <ol className="mt-5 grid gap-2 rounded-lg bg-ink-50 p-4 text-sm text-ink-700 sm:grid-cols-3">
        <li>
          <strong className="text-ink-950">1.</strong> Abre esta página en el móvil y
          pulsa <strong>Compartir</strong>.
        </li>
        <li>
          <strong className="text-ink-950">2.</strong> Elige WhatsApp y tu canal (o «Mi
          estado»). Si el texto no aparece, mantén pulsado y pega: ya está copiado.
        </li>
        <li>
          <strong className="text-ink-950">3.</strong> Marca «Publicado». Cada día hay
          productos nuevos y nunca salen los vendidos.
        </li>
      </ol>

      {status === "loading" ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-ink-100" />
          ))}
        </div>
      ) : (
        <>
          {picks.deal && (
            <Section
              title="🔥 Chollo del día"
              description="Publícalo por la mañana: es el que más mensajes genera."
            >
              {card(picks.deal, "deal")}
            </Section>
          )}
          {picks.news.length > 0 && (
            <Section title="🆕 Novedades" description="Lo que ha llegado esta semana.">
              {picks.news.map((p) => card(p, "news"))}
            </Section>
          )}
          {picks.featured.length > 0 && (
            <Section
              title="⭐ Destacados"
              description="Repártelos a lo largo del día (por ejemplo, a mediodía y por la tarde)."
            >
              {picks.featured.map((p) => card(p, "featured"))}
            </Section>
          )}
          {summary && (
            <section className="mt-10 rounded-xl border border-ink-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-ink-950">
                    Resumen del día
                  </h2>
                  <p className="mt-1 text-sm text-ink-600">
                    Todo en un solo mensaje, para el final del día o para quien no vio las
                    publicaciones.
                  </p>
                </div>
                <CopyButton text={summary} label="Copiar resumen" variant="primary" />
              </div>
              <pre className="mt-4 rounded-lg bg-ink-50 p-4 font-sans text-[0.8125rem] leading-relaxed whitespace-pre-wrap text-ink-700">
                {summary}
              </pre>
            </section>
          )}
        </>
      )}
    </div>
  );
}
