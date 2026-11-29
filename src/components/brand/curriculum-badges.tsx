import { type CurriculumView, STATUS_LABEL } from "@/lib/api/academic";
import { cn } from "@/lib/utils";

const base = "inline-flex items-center rounded-md border px-2 py-0.5 text-xs";

/**
 * Procedencia de una malla. "Oficial" va en verde (tiene documento fuente); "comunitaria"
 * queda neutra. Es la distinción que la marca promete mantener siempre visible.
 */
export function OriginBadge({
  origin,
  className,
}: {
  origin: CurriculumView["origin"];
  className?: string;
}) {
  return (
    <span
      className={cn(
        base,
        origin === "official"
          ? "border-success text-success"
          : "text-muted-foreground",
        className,
      )}
    >
      {origin === "official" ? "Oficial · con fuente" : "Malla comunitaria"}
    </span>
  );
}

/** Estado editorial: el borrador va con borde punteado, como un apunte sin pasar a limpio. */
export function StatusBadge({
  status,
  className,
}: {
  status: CurriculumView["status"];
  className?: string;
}) {
  return (
    <span
      className={cn(
        base,
        status === "draft"
          ? "border-dashed text-muted-foreground"
          : "border-foreground/40",
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
