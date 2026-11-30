export const SITE_URL = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://mallahub.vercel.app")
).replace(/\/$/, "");

export const isIndexable =
  process.env.VERCEL_ENV === "production" || process.env.SEO_INDEX === "1";

/** Recorta en el último espacio antes de `max` (para descripciones de buscadores). */
export function clip(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s.,;:]+$/, "")}…`;
}

/** «Malla 2021» → «2021»: evita «Malla Malla 2021» en títulos. */
export function curriculumLabel(name: string) {
  return name.replace(/^malla\s+/i, "");
}
