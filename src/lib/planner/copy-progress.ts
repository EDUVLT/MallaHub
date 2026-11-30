import type { CurriculumView } from "@/lib/api/academic";
import type { PlanEntries } from "./plan";

export interface CopyProgressPreview {
  entries: PlanEntries;
  courses: { id: string; name: string; status: string }[];
  skipped: { id: string; name: string }[];
}

/** Solo cursos con la misma identidad y entradas de destino aún sin avance. */
export function previewCopyProgress(
  source: CurriculumView,
  sourceEntries: PlanEntries,
  target: CurriculumView,
  targetEntries: PlanEntries,
): CopyProgressPreview {
  const result: CopyProgressPreview = { entries: {}, courses: [], skipped: [] };
  if (source.university.id !== target.university.id || source.id === target.id)
    return result;
  const byCourse = new Map(
    target.entries
      .filter((entry) => entry.courseId)
      .map((entry) => [entry.courseId, entry]),
  );
  for (const entry of source.entries) {
    const progress = sourceEntries[entry.id];
    if (!progress || progress.status === "pending") continue;
    const courseId = entry.courseId ?? progress.chosenCourseId;
    const destination = courseId ? byCourse.get(courseId) : undefined;
    if (!destination) continue;
    const existing = targetEntries[destination.id];
    if (
      existing &&
      (existing.status !== "pending" ||
        existing.period ||
        existing.chosenCourseId)
    ) {
      result.skipped.push({ id: destination.id, name: destination.name });
      continue;
    }
    if (result.entries[destination.id]) continue;
    result.entries[destination.id] = {
      status: progress.status,
      period: progress.period,
      enrollment: progress.enrollment,
      chosenCourseId: null,
    };
    result.courses.push({
      id: destination.id,
      name: destination.name,
      status: progress.status,
    });
  }
  return result;
}
