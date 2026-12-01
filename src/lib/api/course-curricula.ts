import { curriculumLabel } from "@/lib/site";
import type { CourseView } from "./academic";

export type CourseAppearance = CourseView["appearances"][number];

export function publishedAppearances(course: CourseView) {
  return course.appearances.filter((a) => a.curriculum.status === "published");
}

export function appearanceLabel(
  appearance: CourseAppearance,
  appearances: CourseAppearance[],
) {
  const name = `Malla ${curriculumLabel(appearance.curriculum.name)}`;
  const duplicates = appearances.filter(
    (a) =>
      curriculumLabel(a.curriculum.name) ===
      curriculumLabel(appearance.curriculum.name),
  );
  return duplicates.length > 1 ? `${appearance.program.name} · ${name}` : name;
}
