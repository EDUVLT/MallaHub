import type { CurriculumView } from "@/lib/api/academic";
import type { components } from "@/lib/api/schema";

export type PlanStatus = components["schemas"]["PlanEntry"]["status"];
export type ServerPlan = components["schemas"]["StudyPlan"];
export type MyPlans = components["schemas"]["MyPlans"];

export interface PlanEntry {
  status: PlanStatus;
  /** "AAAA-E": 0 verano, 1 ciclo 1, 2 ciclo 2. */
  period: string | null;
  /** Veces matriculado: 1, 2 (bica), 3 (trica)… */
  enrollment: number;
  chosenCourseId?: string | null;
}

/** Estado de cada curso en el plan; los ausentes están pendientes y sin período. */
export type PlanEntries = Record<string, PlanEntry>;

export const STATUS_LABEL: Record<PlanStatus, string> = {
  pending: "Pendiente",
  in_progress: "En curso",
  completed: "Completado",
  failed: "Desaprobado",
};

export const ENROLLMENT_MAX = 9;

/* ── Períodos ───────────────────────────────────────────────────────── */

export const PERIOD_PATTERN = /^(19|20)\d{2}-[0-2]$/;

/** Etapas del año académico (como en el historial de UTEC: "2026 - 0"). */
export const STAGES = [
  { value: 0, label: "Verano" },
  { value: 1, label: "Ciclo 1" },
  { value: 2, label: "Ciclo 2" },
] as const;

export const makePeriod = (year: number, stage: number) => `${year}-${stage}`;

export function splitPeriod(
  period: string | null,
): { year: number; stage: number } | null {
  if (!period || !PERIOD_PATTERN.test(period)) return null;
  const [year, stage] = period.split("-").map(Number);
  return { year, stage };
}

/** "2026-0" → "2026 · Verano". */
export function periodLabel(period: string): string {
  const p = splitPeriod(period);
  if (!p) return period;
  return `${p.year} · ${STAGES[p.stage].label}`;
}

/** Orden cronológico: 2025-2 < 2026-0 (verano) < 2026-1 < 2026-2. */
export const comparePeriods = (a: string, b: string) => a.localeCompare(b);

/** 1 → "1.ª vez", 2 → "Bica", 3 → "Trica", 4 → "4.ª vez". */
export function enrollmentLabel(n: number): string {
  if (n === 2) return "Bica";
  if (n === 3) return "Trica";
  return `${n}.ª vez`;
}

/* ── Normalización y comparación ───────────────────────────────────── */

/** Quita valores por defecto, períodos con otro formato y cursos que ya no están en la malla. */
export function normalize(
  entries: PlanEntries,
  validIds: Set<string>,
): PlanEntries {
  const out: PlanEntries = {};
  for (const [id, e] of Object.entries(entries)) {
    if (!validIds.has(id) || !e) continue;
    const period =
      e.period && PERIOD_PATTERN.test(e.period.trim()) ? e.period.trim() : null;
    const enrollment = Math.min(
      ENROLLMENT_MAX,
      Math.max(1, Math.trunc(Number(e.enrollment) || 1)),
    );
    const status = (
      ["pending", "in_progress", "completed", "failed"] as const
    ).includes(e.status)
      ? e.status
      : "pending";
    const chosenCourseId =
      typeof e.chosenCourseId === "string" && e.chosenCourseId
        ? e.chosenCourseId
        : null;
    if (status === "pending" && !period && !chosenCourseId) continue;
    out[id] = { status, period, enrollment, chosenCourseId };
  }
  return out;
}

export function fromServer(plan: ServerPlan): PlanEntries {
  const out: PlanEntries = {};
  for (const e of plan.entries) {
    out[e.entryId] = {
      status: e.status,
      period: e.period,
      enrollment: e.enrollment ?? 1,
      chosenCourseId: e.chosenCourseId ?? null,
    };
  }
  return out;
}

export function toServer(entries: PlanEntries) {
  return Object.entries(entries).map(([entryId, e]) => ({
    entryId,
    status: e.status,
    period: e.period,
    enrollment: e.enrollment,
    chosenCourseId: e.chosenCourseId ?? null,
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
      (x?.period ?? null) !== (y?.period ?? null) ||
      (x?.enrollment ?? 1) !== (y?.enrollment ?? 1) ||
      (x?.chosenCourseId ?? null) !== (y?.chosenCourseId ?? null)
    ) {
      n++;
    }
  }
  return n;
}

export const isEmpty = (entries: PlanEntries) =>
  Object.keys(entries).length === 0;

/* ── Prerrequisitos ────────────────────────────────────────────────── */

/** Toda la cadena de prerrequisitos de un curso (directos e indirectos). */
export function prerequisiteChain(
  curriculum: CurriculumView,
  id: string,
): string[] {
  const byId = new Map(curriculum.entries.map((e) => [e.id, e]));
  const seen = new Set<string>();
  const stack = [...(byId.get(id)?.prerequisites ?? [])];
  while (stack.length) {
    const next = stack.pop() as string;
    if (seen.has(next)) continue;
    seen.add(next);
    stack.push(...(byId.get(next)?.prerequisites ?? []));
  }
  return [...seen];
}

export function optionPrerequisites(
  curriculum: CurriculumView,
  entryId: string,
  entries: PlanEntries,
): string[] {
  const slot = curriculum.entries.find((e) => e.id === entryId);
  const group = curriculum.electiveGroups.find(
    (g) => g.id === slot?.electiveGroupId,
  );
  return (
    group?.options.find((o) => o.courseId === entries[entryId]?.chosenCourseId)
      ?.requires ?? []
  );
}

/**
 * Si un curso está aprobado o en curso, sus prerrequisitos ya se aprobaron (quizá en otro
 * ciclo). Devuelve el plan con esa cadena completada y qué cursos se infirieron. Los cursos
 * de `keep` no se tocan (p. ej. lo que trae el historial importado manda).
 */
export function inferPrerequisites(
  curriculum: CurriculumView,
  entries: PlanEntries,
  ids: string[],
  keep: Set<string> = new Set(),
): { entries: PlanEntries; inferred: string[] } {
  const next = { ...entries };
  const inferred: string[] = [];
  for (const id of ids) {
    const s = next[id]?.status;
    if (s !== "completed" && s !== "in_progress") continue;
    for (const pre of [
      ...prerequisiteChain(curriculum, id),
      ...optionPrerequisites(curriculum, id, entries),
    ]) {
      if (next[pre]?.status === "completed" || keep.has(pre)) continue;
      next[pre] = {
        status: "completed",
        period: next[pre]?.period ?? null,
        enrollment: next[pre]?.enrollment ?? 1,
        chosenCourseId: next[pre]?.chosenCourseId ?? null,
      };
      inferred.push(pre);
    }
  }
  return { entries: next, inferred: [...new Set(inferred)] };
}

/* ── Estadísticas ──────────────────────────────────────────────────── */

export interface PlanStats {
  completed: number;
  inProgress: number;
  failed: number;
  total: number;
  creditsDone: number;
  totalCredits: number;
  /** Pendientes o desaprobados cuyos prerrequisitos (y créditos mínimos) ya están completados. */
  available: Set<string>;
  /** Pendientes o desaprobados que aún no se pueden llevar, y por qué. */
  blocked: Map<string, Blocked>;
  /** Períodos usados, en orden cronológico. */
  periods: string[];
}

/**
 * Por qué un curso todavía no se puede llevar.
 * - `next`: solo faltan prerrequisitos que se están llevando ahora (se podrá el próximo ciclo).
 * - `locked`: falta algo que aún no se lleva (`missing`) o créditos aprobados (`creditsShort`).
 */
export interface Blocked {
  kind: "next" | "locked";
  /** Prerrequisitos directos sin aprobar ni en curso. */
  missing: string[];
  /** Créditos que faltan para el mínimo, contando los cursos en curso. */
  creditsShort: number;
}

export function planStats(
  curriculum: CurriculumView,
  entries: PlanEntries,
): PlanStats {
  const statusOf = (id: string) => entries[id]?.status ?? "pending";
  let completed = 0;
  let inProgress = 0;
  let failed = 0;
  let creditsDone = 0;
  let creditsInProgress = 0;
  for (const e of curriculum.entries) {
    const s = statusOf(e.id);
    if (s === "completed") {
      completed++;
      creditsDone += e.credits ?? 0;
    } else if (s === "in_progress") {
      inProgress++;
      creditsInProgress += e.credits ?? 0;
    } else if (s === "failed") failed++;
  }
  const available = new Set<string>();
  const blocked = new Map<string, Blocked>();
  for (const e of curriculum.entries) {
    const s = statusOf(e.id);
    if (s !== "pending" && s !== "failed") continue;
    const prerequisites = [
      ...e.prerequisites,
      ...optionPrerequisites(curriculum, e.id, entries),
    ];
    const missing = prerequisites.filter((p) => {
      const ps = statusOf(p);
      return ps !== "completed" && ps !== "in_progress";
    });
    const waiting = prerequisites.some((p) => statusOf(p) === "in_progress");
    const minCredits = e.minCredits ?? 0;
    if (!missing.length && !waiting && minCredits <= creditsDone) {
      available.add(e.id);
      continue;
    }
    const creditsShort = Math.max(
      0,
      minCredits - creditsDone - creditsInProgress,
    );
    // «Próximo ciclo»: todo lo que falta se está llevando ahora y alcanza en créditos.
    const kind = !missing.length && !creditsShort ? "next" : "locked";
    blocked.set(e.id, { kind, missing, creditsShort });
  }
  const periods = [
    ...new Set(
      Object.values(entries)
        .map((e) => e.period)
        .filter((p): p is string => !!p),
    ),
  ].sort(comparePeriods);
  return {
    completed,
    inProgress,
    failed,
    total: curriculum.entries.length,
    creditsDone,
    totalCredits: curriculum.totalCredits,
    available,
    blocked,
    periods,
  };
}

export function countStatus(entries: PlanEntries) {
  let completed = 0;
  let inProgress = 0;
  let failed = 0;
  for (const e of Object.values(entries)) {
    if (e.status === "completed") completed++;
    else if (e.status === "in_progress") inProgress++;
    else if (e.status === "failed") failed++;
  }
  return { completed, inProgress, failed };
}
