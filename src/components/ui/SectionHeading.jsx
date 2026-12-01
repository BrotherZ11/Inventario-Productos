import Link from "./Link";
import { ArrowRightIcon } from "./icons";
import { textLink } from "./styles";

/**
 * Cabecera común de las secciones de la portada: antetítulo opcional, título,
 * descripción y enlace «Ver todo» a la derecha.
 */
export default function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  viewAllTo,
  viewAllLabel = "Ver todo",
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-xs font-semibold tracking-[0.14em] text-brand-600 uppercase">
            {eyebrow}
          </p>
        )}
        <h2
          id={id}
          className="text-[1.375rem] leading-tight font-semibold tracking-tight text-ink-950 sm:text-[1.75rem]"
        >
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 text-sm text-ink-600 sm:text-[0.9375rem]">{subtitle}</p>
        )}
      </div>
      {viewAllTo && (
        <Link to={viewAllTo} className={`${textLink} shrink-0`}>
          {viewAllLabel}
          <ArrowRightIcon className="size-4" />
        </Link>
      )}
    </div>
  );
}
