import { Download, ExternalLink, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { ReportButton } from "@/components/moderation/report-button";
import {
  downloadHref,
  formatSize,
  isLink,
  isPreviewable,
  KIND_LABEL,
  LICENSE_LABEL,
  type ResourceStatus,
  type ResourceSummary,
  STATUS_LABEL,
} from "@/lib/api/resources";
import { curriculumLabel } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ResourcePreview } from "./resource-preview";
import { ResourceVoteControl } from "./resource-votes";

const badge = "inline-flex items-center rounded-md border px-2 py-0.5 text-xs";

/** Procedencia y licencia: siempre visibles, es lo que permite reutilizar el material. */
export function LicenseBadge({
  license,
}: {
  license: ResourceSummary["license"];
}) {
  if (!license) return null;
  const open = license.startsWith("cc");
  return (
    <span
      className={cn(
        badge,
        open ? "border-success text-success" : "text-muted-foreground",
      )}
    >
      {LICENSE_LABEL[license]}
    </span>
  );
}

/** Estado de revisión: en revisión va punteado, como un apunte sin pasar a limpio. */
export function ResourceStatusBadge({ status }: { status: ResourceStatus }) {
  return (
    <span
      className={cn(
        badge,
        status === "pending" && "border-dashed text-muted-foreground",
        status === "approved" && "border-success text-success",
        status === "rejected" && "border-destructive text-destructive",
        status === "withdrawn" &&
          "border-dashed border-destructive/60 text-muted-foreground",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Quién hizo el material, en una línea. */
function credit(r: ResourceSummary): string | null {
  switch (r.authorship) {
    case "own":
      return r.authorName ? `Por ${r.authorName}` : null;
    case "third_party":
      return [r.authorName && `De ${r.authorName}`, r.source]
        .filter(Boolean)
        .join(" · ");
    case "institution":
      return r.source ? `Fuente: ${r.source}` : null;
    case "instructor":
      return r.instructorName ? `Material de ${r.instructorName}` : null;
    case "external":
      return r.url ? new URL(r.url).hostname.replace(/^www\./, "") : null;
  }
}

/**
 * Ficha de un recurso. `actions` reemplaza el botón de descarga (revisión, mis aportes);
 * `meta` agrega líneas propias de cada vista.
 */
export function ResourceCard({
  resource: r,
  badges,
  meta,
  actions,
  actionsClassName,
  headingLevel: Heading = "h3",
  reportable = false,
}: {
  resource: ResourceSummary;
  badges?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  actionsClassName?: string;
  headingLevel?: "h2" | "h3";
  /** Muestra «Reportar» (solo en vistas públicas). */
  reportable?: boolean;
}) {
  const by = credit(r);
  const link = isLink(r);
  return (
    <article className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-sm sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="eyebrow text-[0.7rem]">{KIND_LABEL[r.kind]}</span>
          {r.period && (
            <span className="text-xs text-muted-foreground">· {r.period}</span>
          )}
        </div>
        <Heading className="font-medium text-base leading-snug text-pretty">
          {r.title}
        </Heading>
        {r.description && (
          <p className="text-muted-foreground text-pretty">{r.description}</p>
        )}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {by && <span>{by}</span>}
          {r.file && (
            <span className="inline-flex items-center gap-1">
              <FileText aria-hidden className="size-3.5" />
              {r.file.name.split(".").pop()?.toUpperCase()} ·{" "}
              {formatSize(r.file.size)}
            </span>
          )}
          <span>Subido por {r.uploadedBy}</span>
          {r.curriculum && (
            <span className="rounded-md border border-border px-1.5 py-0.5 text-muted-foreground">
              Malla {curriculumLabel(r.curriculum.name)}
            </span>
          )}
        </p>
        {meta}
        {reportable && <ResourceVoteControl resource={r} />}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          <LicenseBadge license={r.license} />
          {badges}
        </div>
      </div>
      <div className={cn("flex shrink-0 flex-wrap gap-2", actionsClassName)}>
        {actions ??
          (link && r.url ? (
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={actionClass}
            >
              <ExternalLink aria-hidden className="size-4" />
              Abrir enlace
              <span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          ) : r.file ? (
            <>
              {isPreviewable(r.file.contentType) && (
                <ResourcePreview
                  id={r.id}
                  title={r.title}
                  className={actionClass}
                />
              )}
              <a href={downloadHref(r.id)} className={actionClass}>
                <Download aria-hidden className="size-4" />
                Descargar
                <span className="sr-only"> {r.title}</span>
              </a>
            </>
          ) : null)}
        {reportable && (
          <ReportButton targetType="resource" targetId={r.id} label={r.title} />
        )}
      </div>
    </article>
  );
}

/** Botón-enlace con área táctil de 44 px. */
export const actionClass =
  "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
