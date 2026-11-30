import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/utils";

export type ElectiveProposal = components["schemas"]["ElectiveProposal"];

const LABEL: Record<ElectiveProposal["status"], string> = {
  pending: "En revisión",
  accepted: "Aceptada",
  rejected: "Rechazada",
};

/** Estado de una propuesta, con texto (no solo color). */
export function ProposalStatusBadge({
  status,
}: {
  status: ElectiveProposal["status"];
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs",
        status === "pending" && "border-dashed text-muted-foreground",
        status === "accepted" && "border-success text-success",
        status === "rejected" && "border-destructive text-destructive",
      )}
    >
      {LABEL[status]}
    </span>
  );
}

/** Enlace a la malla de la propuesta. */
export function curriculumHref(p: ElectiveProposal): string {
  const c = p.curriculum;
  return `/universidades/${c.university.slug}/${c.program.slug}/${c.slug}`;
}
