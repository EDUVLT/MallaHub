import type { components, paths } from "./schema";

export type ReportBody =
  paths["/api/reports"]["post"]["requestBody"]["content"]["application/json"];
export type ReportTarget = ReportBody["targetType"];
export type ReportReason = ReportBody["reason"];
export type OpenReport = components["schemas"]["OpenReports"][number];
export type HistoryEntry = components["schemas"]["ModerationHistory"][number];
export type ModerationSummary = components["schemas"]["ModerationSummary"];
export type ReportOutcome =
  paths["/api/moderation/reports/{id}/resolve"]["post"]["requestBody"]["content"]["application/json"]["outcome"];

export const REASON_LABEL: Record<ReportReason, string> = {
  copyright: "Infringe derechos de autor",
  personal_data: "Incluye datos personales",
  wrong_info: "Información incorrecta o desactualizada",
  broken_file: "El archivo no abre o no corresponde",
  inappropriate: "Contenido inapropiado o spam",
  other: "Otro motivo",
};

const MESSAGE_REASONS: ReportReason[] = [
  "inappropriate",
  "personal_data",
  "copyright",
  "wrong_info",
  "other",
];

/** Motivos según lo reportado (los de archivo solo aplican a recursos). */
export const REASONS_FOR: Record<ReportTarget, ReportReason[]> = {
  resource: [
    "copyright",
    "personal_data",
    "wrong_info",
    "broken_file",
    "inappropriate",
    "other",
  ],
  course: ["wrong_info", "other"],
  curriculum: ["wrong_info", "other"],
  thread: MESSAGE_REASONS,
  reply: MESSAGE_REASONS,
};

export const TARGET_LABEL: Record<ReportTarget, string> = {
  resource: "Recurso",
  course: "Curso",
  curriculum: "Malla",
  thread: "Tema de debate",
  reply: "Respuesta",
};

/** Un tema o una respuesta de un debate. */
export const isMessage = (t: ReportTarget) => t === "thread" || t === "reply";

export const OUTCOME_LABEL: Record<ReportOutcome, string> = {
  withdrawn: "Retirar",
  corrected: "Marcar como corregido",
  dismissed: "Descartar",
};

export const ACTION_LABEL: Record<HistoryEntry["action"], string> = {
  "resource.approved": "Aprobó",
  "resource.rejected": "Rechazó",
  "resource.withdrawn": "Retiró",
  "resource.restored": "Restauró",
  "thread.removed": "Retiró",
  "reply.removed": "Retiró",
  "report.resolved": "Resolvió reportes de",
};

/** Horas → texto corto ("menos de 1 h", "5 h", "2,5 días"). */
export function formatHours(hours: number | null): string {
  if (hours == null) return "—";
  if (hours < 1) return "menos de 1 h";
  if (hours < 48) return `${Math.round(hours)} h`;
  return `${(hours / 24).toLocaleString("es", { maximumFractionDigits: 1 })} días`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
