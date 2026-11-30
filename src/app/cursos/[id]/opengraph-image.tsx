import {
  shareContentType,
  shareImage,
  shareSize,
} from "@/components/brand/share-image";
import { getCourse } from "@/lib/api/seo";
export const size = shareSize;
export const contentType = shareContentType;
export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data } = await getCourse(id);
  return shareImage(
    data ? `${data.code ? `${data.code} ` : ""}${data.name}` : "Curso",
    data?.university.shortName ?? data?.university.name ?? "MallaHub",
  );
}
