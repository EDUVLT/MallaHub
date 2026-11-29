import type { CurriculumView } from "@/lib/api/academic";
import type { components } from "@/lib/api/schema";

export type PlanStatus = components["schemas"]["PlanEntry"]["status"];
export type ServerPlan = components["schemas"]["StudyPlan"];
export type MyPlans = components["schemas"]["MyPlans"];

/** Estado de cada curso en el plan; los ausentes están pendientes y sin período. */
export type PlanEntries = Record<
  string,
  { status: PlanStatus; period: string | null }
>;

export const STATUS_LABEL: Record<PlanStatus, string> = {
  pending: "Pendiente",
  in_progress: "En curso",
  completed: "Completado",
};

export const PERIOD_MAX = 20;

/** Quita valores por defecto y cursos que ya no están en la malla. */
export function normalize(
  entries: PlanEntries,
  validIds: Set<string>,
): PlanEntries {
  const out: PlanEntries = {};
  for (const [id, e] of Object.entries(entries)) {
    if (!validIds.has(id)) continue;
    const period = e.period?.trim().slice(0, PERIOD_MAX) || null;
    if (e.status === "pending" && !period) continue;
    out[id] = { status: e.status, period };
  }
  return out;
}

export function fromServer(plan: ServerPlan): PlanEntries {
  const out: PlanEntries = {};
  for (const e of plan.entries) {
    out[e.entryId] = { status: e.status, period: e.period };
  }
  return out;
}

export function toServer(entries: PlanEntries) {
  return Object.entries(entries).map(([entryId, e]) => ({
    entryId,
    status: e.status,
    period: e.period,
  }));
}

/** Cursos en que dos versiones del plan no coinciden. */
export function differences(a: PlanEntries, b: PlanEntries): number {
  let n = 0;
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[id];
    const y = b[id];
    if (
      x?.status !== y?.status ||
      (x?.period ?? null) !== (y?.period ?? null)
    ) {
      n++;
    }
  }
  return n;
}

export const isEmpty = (entries: PlanEntries) =>
  Object.keys(entries).length === 0;

export interface PlanStats {
  completed: number;
  inProgress: number;
  total: number;
  creditsDone: number;
  totalCredits: number;
  /** Pendientes cuyos prerrequisitos (y créditos mínimos) ya están completados. */
  available: Set<string>;
  /** Períodos usados, ordenados ("2025-2" antes de "2026-1"). */
  periods: string[];
}

export function planStats(
  curriculum: CurriculumView,
  entries: PlanEntries,
): PlanStats {
  const statusOf = (id: string) => entries[id]?.status ?? "pending";
  let completed = 0;
  let inProgress = 0;
  let creditsDone = 0;
  for (const e of curriculum.entries) {
    const s = statusOf(e.id);
    if (s === "completed") {
      completed++;
      creditsDone += e.credits ?? 0;
    } else if (s === "in_progress") inProgress++;
  }
  const available = new Set<string>();
  for (const e of curriculum.entries) {
    if (statusOf(e.id) !== "pending") continue;
    const ready = e.prerequisites.every((p) => statusOf(p) === "completed");
    if (ready && (e.minCredits ?? 0) <= creditsDone) available.add(e.id);
  }
  const periods = [
    ...new Set(
      Object.values(entries)
        .map((e) => e.period)
        .filter((p): p is string => !!p),
    ),
  ].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
  return {
    completed,
    inProgress,
    total: curriculum.entries.length,
    creditsDone,
    totalCredits: curriculum.totalCredits,
    available,
    periods,
  };
}

export function countStatus(entries: PlanEntries) {
  let completed = 0;
  let inProgress = 0;
  for (const e of Object.values(entries)) {
    if (e.status === "completed") completed++;
    else if (e.status === "in_progress") inProgress++;
  }
  return { completed, inProgress };
}
