import { Mail, SquarePen } from "lucide-react";
import { CONTACT_EMAIL } from "@/components/doc-page";
import { cn } from "@/lib/utils";

const ISSUE_URL =
  "https://github.com/eduvlt/MallaHub-backend/issues/new?template=nueva-malla.yml";

/** Correo prellenado para pedir una malla (el estudiante solo completa los datos). */
export function requestCurriculumHref(query?: string) {
  const subject = "Quiero mi malla en MallaHub";
  const body = [
    "Hola, me gustaría ver esta malla en MallaHub:",
    "",
    ...(query ? [`Busqué: «${query}»`, ""] : []),
    "Universidad:",
    "Carrera:",
    "Año o versión de la malla:",
    "Enlace al documento oficial (si lo tienes):",
  ].join("\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Salida cuando una malla no está publicada: pedirla por correo o ayudar a transcribirla con un
 * issue en GitHub (desde un fork con PR, o dejando los datos para que el equipo haga el PR).
 */
export function MissingCurriculum({
  query,
  className,
}: {
  /** Lo que buscó el estudiante, para prellenar el correo. */
  query?: string;
  className?: string;
}) {
  const link =
    "tap inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-foreground";
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground",
        className,
      )}
    >
      <span>¿No está tu carrera?</span>
      <a
        href={requestCurriculumHref(query)}
        className={cn(link, "text-foreground")}
      >
        <Mail aria-hidden className="size-4" />
        Pídela
      </a>
      <a
        href={ISSUE_URL}
        target="_blank"
        rel="noreferrer"
        className={cn(link, "text-foreground")}
      >
        <SquarePen aria-hidden className="size-4" />
        Ayuda a transcribirla
      </a>
    </div>
  );
}
