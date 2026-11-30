import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import type { CurriculumView, UniversityList } from "@/lib/api/academic";
import { curriculumHref } from "@/lib/api/academic";
import { SITE_URL } from "@/lib/site";

const staticPaths = [
  "/",
  "/universidades",
  "/ayuda",
  "/ayuda/moderacion",
  "/terminos",
  "/privacidad",
];

async function catalog(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife({ revalidate: 3600, expire: 7200 });
  const rows: MetadataRoute.Sitemap = [];
  try {
    const base = process.env.API_URL ?? "http://localhost:4000";
    const response = await fetch(`${base}/api/academic/universities`);
    if (!response.ok) return rows;
    const universities = (await response.json()) as UniversityList;
    for (const university of universities) {
      rows.push({ url: `${SITE_URL}/universidades/${university.slug}` });
      for (const program of university.programs) {
        const published = program.curricula.filter(
          (c) => c.status === "published",
        );
        if (!published.length) continue;
        rows.push({
          url: `${SITE_URL}/universidades/${university.slug}/${program.slug}`,
        });
        for (const curriculum of published) {
          const detail = await fetch(
            `${base}/api/academic/universities/${university.slug}/programs/${program.slug}/curricula/${curriculum.slug}`,
          );
          if (!detail.ok) continue;
          const data = (await detail.json()) as CurriculumView;
          rows.push({
            url: `${SITE_URL}${curriculumHref(university.slug, program.slug, curriculum.slug)}`,
            lastModified: data.updatedAt,
          });
          for (const entry of data.entries)
            if (entry.courseId) {
              rows.push({ url: `${SITE_URL}/cursos/${entry.courseId}` });
            }
          for (const group of data.electiveGroups) {
            for (const option of group.options)
              rows.push({ url: `${SITE_URL}/cursos/${option.courseId}` });
          }
        }
      }
    }
  } catch {
    // Static URLs remain available when the API is temporarily unreachable.
  }
  return rows;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRows = staticPaths.map((path) => ({ url: `${SITE_URL}${path}` }));
  const dynamicRows = await catalog();
  return [
    ...staticRows,
    ...Array.from(new Map(dynamicRows.map((row) => [row.url, row])).values()),
  ];
}
