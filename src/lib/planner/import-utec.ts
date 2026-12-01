import type { CurriculumView } from "@/lib/api/academic";
import type { PlanEntries, PlanStatus } from "./plan";

/**
 * Importación del historial académico de UTEC (Sistema académico → Mi avance académico →
 * Historial académico → ícono de Excel). El archivo se lee en el navegador; nunca se sube.
 *
 * Columnas esperadas (se buscan por nombre, no por posición): Codigo, Curso, Periodo
 * ("2026 - 1"), Veces matriculado, Malla, Creditos, Nota ("-" si está en curso), Estado.
 */

/** Nota mínima aprobatoria en UTEC (escala vigesimal). */
export const PASS_GRADE = 11;

export class HistoryFormatError extends Error {}

export interface HistoryRow {
  code: string;
  name: string;
  period: string | null;
  enrollment: number;
  /** null si aún no tiene nota (en curso). */
  grade: number | null;
  /** Texto original de la nota cuando no es un número ni "-" (p. ej. retiro). */
  otherGrade: string | null;
  curriculumCode: string | null;
}

const clean = (v: unknown) =>
  String(v ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();

const COLUMNS = {
  code: ["codigo", "cod. curso", "codigo curso"],
  name: ["curso", "nombre del curso", "asignatura"],
  period: ["periodo", "periodo academico", "ciclo academico"],
  enrollment: ["veces matriculado", "vez", "veces"],
  curriculum: ["malla", "plan"],
  grade: ["nota", "nota final", "promedio"],
} as const;

/** "2026 - 1" → "2026-1"; "2026 - 0" es verano. */
export function parsePeriod(raw: unknown): string | null {
  const m = String(raw ?? "").match(/((?:19|20)\d{2})\s*-\s*([0-2])\b/);
  return m ? `${m[1]}-${m[2]}` : null;
}

export async function readUtecHistory(file: File): Promise<HistoryRow[]> {
  if (!/\.xlsx$/i.test(file.name)) {
    throw new HistoryFormatError(
      "El archivo debe ser .xlsx (el que descargas con el ícono de Excel).",
    );
  }
  const { readSheet } = await import("read-excel-file/universal");
  let sheet: unknown[][];
  try {
    sheet = (await readSheet(await file.arrayBuffer())) as unknown[][];
  } catch {
    throw new HistoryFormatError("No pudimos leer el archivo de Excel.");
  }

  // La fila de encabezados puede no ser la primera.
  const headerIndex = sheet.slice(0, 15).findIndex((row) => {
    const cells = row.map(clean);
    return (
      COLUMNS.code.some((c) => cells.includes(c)) &&
      COLUMNS.grade.some((c) => cells.includes(c))
    );
  });
  if (headerIndex < 0) {
    throw new HistoryFormatError(
      "Este archivo no parece el historial académico de UTEC: no encontramos las columnas «Codigo» y «Nota».",
    );
  }
  const header = sheet[headerIndex].map(clean);
  const col = (names: readonly string[]) =>
    header.findIndex((h) => names.includes(h));
  const idx = {
    code: col(COLUMNS.code),
    name: col(COLUMNS.name),
    period: col(COLUMNS.period),
    enrollment: col(COLUMNS.enrollment),
    curriculum: col(COLUMNS.curriculum),
    grade: col(COLUMNS.grade),
  };

  const rows: HistoryRow[] = [];
  for (const raw of sheet.slice(headerIndex + 1)) {
    const code = String(raw[idx.code] ?? "")
      .trim()
      .toUpperCase();
    if (!code) continue;
    const gradeText = String(raw[idx.grade] ?? "").trim();
    const numeric = Number(gradeText.replace(",", "."));
    const isNumber = gradeText !== "" && Number.isFinite(numeric);
    const pending = gradeText === "" || gradeText === "-";
    rows.push({
      code,
      name: idx.name >= 0 ? String(raw[idx.name] ?? "").trim() : code,
      period: idx.period >= 0 ? parsePeriod(raw[idx.period]) : null,
      enrollment:
        idx.enrollment >= 0
          ? Math.max(1, Number.parseInt(String(raw[idx.enrollment]), 10) || 1)
          : 1,
      grade: isNumber ? numeric : null,
      otherGrade: !isNumber && !pending ? gradeText : null,
      curriculumCode:
        idx.curriculum >= 0 ? String(raw[idx.curriculum] ?? "").trim() : null,
    });
  }
  if (rows.length === 0) {
    throw new HistoryFormatError("El historial no tiene cursos.");
  }
  return rows;
}

export interface ImportPreview {
  /** Plan con lo que trae el historial (solo esos cursos). */
  entries: PlanEntries;
  counts: Record<Exclude<PlanStatus, "pending">, number>;
  /** Cursos llevados más de una vez (bica, trica…). */
  repeated: { name: string; enrollment: number }[];
  /** Cursos que no están en la malla y se ubicaron en espacios de electivo. */
  electives: { code: string; name: string; slot: string }[];
  /** Cursos que no están en la malla ni caben en un electivo. */
  unmatched: { code: string; name: string }[];
  /** Notas que no son número (p. ej. retiro): se tomaron como no aprobadas. */
  unknownGrades: { code: string; name: string; grade: string }[];
  /** Pocos códigos coinciden: probablemente es el historial de otra malla. */
  otherCurriculum: boolean;
  curriculumCode: string | null;
}

/** Cruza el historial con la malla por código de curso. */
export function previewImport(
  curriculum: CurriculumView,
  rows: HistoryRow[],
): ImportPreview {
  // Cada curso puede aparecer varias veces (una por matrícula): manda la última.
  const byCode = new Map<string, HistoryRow[]>();
  for (const r of rows) byCode.set(r.code, [...(byCode.get(r.code) ?? []), r]);

  const entryByCode = new Map(
    curriculum.entries
      .filter((e) => e.code)
      .map((e) => [String(e.code).toUpperCase(), e]),
  );
  const entryByName = new Map(
    curriculum.entries
      .filter((e) => !e.isSlot && e.name)
      .map((e) => [clean(e.name), e]),
  );
  const usedEntries = new Set<string>();
  const freeSlots = curriculum.entries
    .filter((e) => e.isSlot)
    .sort((a, b) => a.term - b.term || a.position - b.position);

  const out: ImportPreview = {
    entries: {},
    counts: { completed: 0, in_progress: 0, failed: 0 },
    repeated: [],
    electives: [],
    unmatched: [],
    unknownGrades: [],
    otherCurriculum: false,
    curriculumCode: rows.find((r) => r.curriculumCode)?.curriculumCode ?? null,
  };

  const courses = [...byCode.values()]
    .map((attempts) =>
      attempts.sort(
        (a, b) =>
          (a.period ?? "").localeCompare(b.period ?? "") ||
          a.enrollment - b.enrollment,
      ),
    )
    // Electivos en orden cronológico: llenan los espacios del primero al último.
    .sort((a, b) =>
      (a.at(-1)?.period ?? "").localeCompare(b.at(-1)?.period ?? ""),
    );

  let matched = 0;
  for (const attempts of courses) {
    const last = attempts[attempts.length - 1];
    const status: Exclude<PlanStatus, "pending"> =
      last.grade == null && !last.otherGrade
        ? "in_progress"
        : last.grade != null && last.grade >= PASS_GRADE
          ? "completed"
          : "failed";
    if (last.otherGrade) {
      out.unknownGrades.push({
        code: last.code,
        name: last.name,
        grade: last.otherGrade,
      });
    }
    const enrollment = Math.min(
      9,
      Math.max(
        last.enrollment,
        ...attempts.map((a) => a.enrollment),
        attempts.length,
      ),
    );

    let entryId = entryByCode.get(last.code)?.id;
    if (!entryId && last.name) entryId = entryByName.get(clean(last.name))?.id;
    if (entryId && usedEntries.has(entryId)) continue;
    if (entryId) {
      matched++;
    } else {
      const slot = freeSlots.shift();
      if (!slot) {
        out.unmatched.push({ code: last.code, name: last.name });
        continue;
      }
      entryId = slot.id;
      out.electives.push({ code: last.code, name: last.name, slot: slot.name });
    }
    usedEntries.add(entryId);
    out.entries[entryId] = { status, period: last.period, enrollment };
    out.counts[status]++;
    if (enrollment > 1) out.repeated.push({ name: last.name, enrollment });
  }
  // Si casi nada coincide por código, el archivo es de otra carrera o malla.
  out.otherCurriculum = matched < Math.max(1, byCode.size * 0.5);
  return out;
}
