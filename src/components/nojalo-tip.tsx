import { Calculator, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

/** Calculadora de notas (proyecto externo, software libre): web y app de escritorio. */
export const NOJALO_WEB = "https://josephanderson234.github.io/nojalo/";
export const NOJALO_DOWNLOAD =
  "https://github.com/JosephAnderson234/nojalo/releases/latest";

const linkClass =
  "tap inline-flex items-center gap-1.5 rounded-md px-1 font-semibold underline underline-offset-4";

/**
 * «¿Cuánto necesitas para no jalar?»: lleva a Nojalo para registrar notas y calcular lo que
 * falta en el final. Se muestra cuando el estudiante tiene cursos en curso.
 */
export function NojaloTip({
  hint,
  className,
}: {
  hint: string;
  className?: string;
}) {
  return (
    <aside
      aria-label="Calcular tus notas"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 rounded-lg bg-highlight-soft px-4 py-3 text-sm text-highlight-foreground",
        className,
      )}
    >
      <Calculator aria-hidden className="mt-0.5 size-5 shrink-0" />
      <p className="text-pretty">
        <span className="font-semibold">¿Cuánto necesitas para no jalar?</span>{" "}
        {hint}
      </p>
      <div className="col-start-2 -ml-1 flex flex-wrap gap-x-4">
        <a
          href={NOJALO_WEB}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          Abrir Nojalo
          <ExternalLink aria-hidden className="size-3.5" />
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
        <a
          href={NOJALO_DOWNLOAD}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          Descargar app
          <span className="font-normal">(Windows y Linux)</span>
          <ExternalLink aria-hidden className="size-3.5" />
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
      </div>
    </aside>
  );
}
