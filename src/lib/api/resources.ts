import { apiErrorMessage } from "./academic";
import { api } from "./client";
import type { components, paths } from "./schema";

export type ResourceSummary = components["schemas"]["ResourceList"][number];
export type MyResource = components["schemas"]["MyResourceList"][number];
export type ReviewItem = components["schemas"]["ReviewQueue"][number];
export type ResourceKind = ResourceSummary["kind"];
export type Authorship = ResourceSummary["authorship"];
export type License = NonNullable<ResourceSummary["license"]>;
export type ResourceStatus = MyResource["status"];

export const KIND_LABEL: Record<ResourceKind, string> = {
  syllabus: "Sílabo",
  notes: "Apuntes",
  slides: "Diapositivas",
  exercises: "Ejercicios",
  exam: "Examen pasado",
  project: "Proyecto",
  bibliography: "Bibliografía",
  video: "Video",
  tool: "Herramienta",
  other: "Otro",
};

export const KINDS = Object.keys(KIND_LABEL) as ResourceKind[];

/** Un enlace es cualquier tipo de recurso que vive fuera de MallaHub (sin archivo). */
export const isLink = (r: Pick<ResourceSummary, "authorship">) =>
  r.authorship === "external";

export const LICENSE_LABEL: Record<License, string> = {
  "cc-by-4.0": "CC BY 4.0",
  "cc-by-sa-4.0": "CC BY-SA 4.0",
  "cc-by-nc-4.0": "CC BY-NC 4.0",
  "cc-by-nc-sa-4.0": "CC BY-NC-SA 4.0",
  "cc0-1.0": "CC0 (dominio público)",
  institutional: "Documento institucional",
  "instructor-permission": "Con permiso del docente",
};

/** Licencias abiertas que se pueden elegir para material propio o de terceros. */
export const OPEN_LICENSES = [
  "cc-by-4.0",
  "cc-by-sa-4.0",
  "cc-by-nc-4.0",
  "cc-by-nc-sa-4.0",
  "cc0-1.0",
] as const satisfies License[];

export const STATUS_LABEL: Record<ResourceStatus, string> = {
  uploading: "Subiendo",
  pending: "En revisión",
  approved: "Publicado",
  rejected: "Rechazado",
  withdrawn: "Retirado",
};

/** Formatos aceptados (el servidor vuelve a comprobarlo, también por contenido). */
export const ACCEPT =
  ".pdf,.png,.jpg,.jpeg,.webp,.docx,.pptx,.xlsx,.zip,application/pdf,image/png,image/jpeg,image/webp";
export const MAX_UPLOAD_MB = 20;

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** PDF e imágenes tienen vista previa; el resto (Office, ZIP) solo se descarga. */
export const isPreviewable = (contentType: string) =>
  contentType === "application/pdf" ||
  ["image/png", "image/jpeg", "image/webp"].includes(contentType);

/** Descarga: la API redirige a un enlace firmado que vence en minutos. */
export const downloadHref = (id: string) =>
  `/api/resources/${id}/download` as const;

export type SubmitBody =
  paths["/api/resources"]["post"]["requestBody"]["content"]["application/json"];

/** PUT directo al almacenamiento con progreso (fetch no informa progreso de subida). */
function putFile(
  upload: NonNullable<components["schemas"]["SubmitResourceResult"]["upload"]>,
  file: File,
  onProgress: (fraction: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(upload.method, upload.url);
    for (const [name, value] of Object.entries(upload.headers)) {
      xhr.setRequestHeader(name, value);
    }
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`upload ${xhr.status}`));
    xhr.onerror = () => reject(new Error("network"));
    xhr.send(file);
  });
}

/**
 * Aporta un recurso: registra los datos, sube el archivo directo al almacenamiento (los
 * bytes no pasan por el frontend) y confirma. Devuelve el estado final o un mensaje de error.
 */
export async function submitResource(
  body: SubmitBody,
  file: File | null,
  onProgress: (fraction: number) => void,
): Promise<{ status: ResourceStatus } | { error: string }> {
  const created = await api.POST("/api/resources", { body });
  if (!created.data) {
    return {
      error: apiErrorMessage(created.error, "No pudimos registrar el recurso."),
    };
  }
  const { id, upload } = created.data;
  if (!upload || !file) return { status: created.data.status };

  try {
    await putFile(upload, file, onProgress);
  } catch {
    return {
      error:
        "La subida del archivo se interrumpió. Revisa tu conexión y vuelve a intentarlo.",
    };
  }

  const done = await api.POST("/api/resources/{id}/complete", {
    params: { path: { id } },
  });
  if (!done.data) {
    return {
      error: apiErrorMessage(done.error, "No pudimos confirmar la subida."),
    };
  }
  return { status: done.data.status };
}
