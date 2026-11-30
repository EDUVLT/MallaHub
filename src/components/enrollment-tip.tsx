import { CalendarDays, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

/** Armador de horarios de UTEC (proyecto externo): por ahora solo existe para UTEC. */
const HORARIOS_URL = "https://horariosapp.vercel.app/";

export const hasEnrollmentTip = (universitySlug: string) =>
  universitySlug === "utec";

/**
 * «¿Te vas a matricular?»: lleva a UTEC Horarios para elegir secciones y ver el horario
 * semanal. Se muestra donde el estudiante decide qué llevar (lo disponible en la malla y la
 * ficha del curso).
 */
export function EnrollmentTip({
  hint = "Elige secciones y arma tu horario semanal en UTEC Horarios.",
  className,
}: {
  hint?: string;
  className?: string;
}) {
  return (
    <aside
      aria-label="Armar tu horario"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-lg bg-highlight-soft px-4 py-3 text-sm text-highlight-foreground sm:grid-cols-[auto_minmax(0,1fr)_auto]",
        className,
      )}
    >
      <CalendarDays aria-hidden className="size-5 shrink-0" />
      <p className="text-pretty">
        <span className="font-semibold">¿Te vas a matricular?</span> {hint}
      </p>
      <a
        href={HORARIOS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="tap col-start-2 -ml-1 inline-flex items-center gap-1.5 self-start justify-self-start rounded-md px-1 font-semibold underline underline-offset-4 sm:col-start-auto sm:ml-0 sm:self-center"
      >
        Ir a Horarios
        <ExternalLink aria-hidden className="size-3.5" />
        <span className="sr-only"> (se abre en otra pestaña)</span>
      </a>
    </aside>
  );
}
