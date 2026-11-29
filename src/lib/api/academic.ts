import type { components } from "./schema";

export type UniversityList = components["schemas"]["UniversityList"];
export type University = UniversityList[number];
export type CurriculumView = components["schemas"]["CurriculumView"];
export type CurriculumEntry = CurriculumView["entries"][number];
export type CourseView = components["schemas"]["CourseView"];

export const ORIGIN_LABEL: Record<CurriculumView["origin"], string> = {
  official: "Oficial",
  community: "Comunitaria",
};

export const STATUS_LABEL: Record<CurriculumView["status"], string> = {
  draft: "Borrador",
  published: "Publicada",
};

export const KIND_LABEL: Record<CurriculumEntry["kind"], string> = {
  required: "Obligatorio",
  elective: "Electivo",
};

export function curriculumHref(
  university: string,
  program: string,
  curriculum: string,
) {
  return `/universidades/${university}/${program}/${curriculum}` as const;
}

/** Entradas agrupadas por ciclo (1..n), en su orden. */
export function byTerm(entries: CurriculumEntry[], terms: number) {
  return Array.from({ length: terms }, (_, i) =>
    entries
      .filter((e) => e.term === i + 1)
      .sort((a, b) => a.position - b.position),
  );
}

/** Texto de error de una respuesta de la API (`{ message }`), con respaldo. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message: unknown }).message;
    if (typeof message === "string" && message) return message;
    if (Array.isArray(message) && typeof message[0] === "string")
      return message[0];
  }
  return fallback;
}
