import {
  shareContentType,
  shareImage,
  shareSize,
} from "@/components/brand/share-image";
import { getCurriculum } from "@/lib/api/seo";
import { curriculumLabel } from "@/lib/site";
export const size = shareSize;
export const contentType = shareContentType;
export default async function Image({
  params,
}: {
  params: Promise<{ universidad: string; carrera: string; malla: string }>;
}) {
  const { universidad, carrera, malla } = await params;
  const { data } = await getCurriculum(universidad, carrera, malla);
  return shareImage(
    data
      ? `${data.program.name} · Malla ${curriculumLabel(data.name)}`
      : "Malla curricular",
    data?.university.shortName ?? data?.university.name ?? "MallaHub",
  );
}
