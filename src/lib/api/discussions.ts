import type { components } from "./schema";

export type ThreadSummary = components["schemas"]["ThreadList"][number];
export type ThreadView = components["schemas"]["ThreadView"];
export type ReplyView = ThreadView["replies"][number];

export const TITLE_MIN = 5;
export const TITLE_MAX = 140;
export const BODY_MAX = 5000;

export const threadHref = (courseId: string, threadId: string) =>
  `/cursos/${courseId}/debates/${threadId}` as const;

const relative = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
const absolute = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Lima",
});

/** «hace 5 minutos», «ayer», «hace 3 días»; después de un mes, la fecha. */
export function timeAgo(iso: string, now = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return "hace un momento";
  if (abs < 3600) return relative.format(Math.round(seconds / 60), "minute");
  if (abs < 86_400) return relative.format(Math.round(seconds / 3600), "hour");
  if (abs < 30 * 86_400) {
    return relative.format(Math.round(seconds / 86_400), "day");
  }
  return absolute.format(new Date(iso));
}

/** Fecha completa para el atributo `title` / lector de pantalla. */
export const fullDate = (iso: string) =>
  new Intl.DateTimeFormat("es-PE", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Lima",
  }).format(new Date(iso));

export const repliesLabel = (n: number) =>
  n === 0 ? "Sin respuestas" : n === 1 ? "1 respuesta" : `${n} respuestas`;
