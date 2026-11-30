import {
  shareContentType,
  shareImage,
  shareSize,
} from "@/components/brand/share-image";
export const size = shareSize;
export const contentType = shareContentType;
export default function Image() {
  return shareImage("Tu carrera, ciclo por ciclo", "Mallas y cursos");
}
