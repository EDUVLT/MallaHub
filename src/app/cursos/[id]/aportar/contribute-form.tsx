"use client";

import { Link2, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api/client";
import {
  appearanceLabel,
  type CourseAppearance,
} from "@/lib/api/course-curricula";
import {
  ACCEPT,
  type Authorship,
  formatSize,
  KIND_LABEL,
  KINDS,
  LICENSE_LABEL,
  MAX_UPLOAD_MB,
  OPEN_LICENSES,
  type ResourceKind,
  type ResourceStatus,
  type SubmitBody,
  submitResource,
} from "@/lib/api/resources";
import { cn } from "@/lib/utils";

/** Un archivo se aloja en MallaHub; un enlace abre el recurso donde ya está publicado. */
const DELIVERY = {
  file: { label: "Subir un archivo", Icon: Upload },
  link: { label: "Pegar un enlace", Icon: Link2 },
} as const;
type Delivery = keyof typeof DELIVERY;

const AUTHORSHIP: Record<
  Exclude<Authorship, "external">,
  { label: string; hint: string }
> = {
  own: {
    label: "Lo hice yo",
    hint: "Tus apuntes, resúmenes o ejercicios resueltos. Eliges con qué licencia lo compartes.",
  },
  third_party: {
    label: "Es de otra persona, con licencia abierta",
    hint: "Material publicado con Creative Commons o similar. Indica el autor, la fuente y la misma licencia del original.",
  },
  institution: {
    label: "Documento oficial del curso",
    hint: "El sílabo que entrega la universidad. Indica de dónde lo obtuviste.",
  },
  instructor: {
    label: "Material del docente",
    hint: "Diapositivas o guías de clase (p. ej. de Canvas). Solo con permiso del docente: indica cómo lo diste por confirmado.",
  },
};

/** Procedencias posibles según el tipo: solo el sílabo es documento institucional. */
function authorshipsFor(kind: ResourceKind) {
  if (kind === "syllabus") return ["institution", "third_party"] as const;
  return ["own", "third_party", "instructor"] as const;
}

type Access = "loading" | "anonymous" | "not-allowed" | "allowed";

const inputClass =
  "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30";

export function ContributeForm({
  courseId,
  appearances,
  selectedCurriculumId,
}: {
  courseId: string;
  appearances: CourseAppearance[];
  selectedCurriculumId?: string;
}) {
  const router = useRouter();
  const [access, setAccess] = useState<Access>("loading");
  const [kind, setKind] = useState<ResourceKind>("notes");
  const [delivery, setDelivery] = useState<Delivery>("file");
  const [authorship, setAuthorship] =
    useState<Exclude<Authorship, "external">>("own");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<ResourceStatus | null>(null);

  useEffect(() => {
    api.GET("/api/me").then(({ data, response }) => {
      if (response.status === 401) return setAccess("anonymous");
      const allowed =
        !!data?.studentVerification ||
        data?.role === "moderator" ||
        data?.role === "admin";
      setAccess(allowed ? "allowed" : "not-allowed");
    });
  }, []);

  const isLink = delivery === "link";
  const options = authorshipsFor(kind);
  const who: Exclude<Authorship, "external"> = (
    options as readonly string[]
  ).includes(authorship)
    ? authorship
    : options[0];

  function onKind(next: ResourceKind) {
    setKind(next);
    setError("");
  }

  function onFile(next: File | null) {
    setError("");
    if (next && next.size > MAX_UPLOAD_MB * 1024 * 1024) {
      setFile(null);
      setError(
        `El archivo pesa ${formatSize(next.size)}; el máximo es ${MAX_UPLOAD_MB} MB.`,
      );
      return;
    }
    setFile(next);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => {
      const v = data.get(name);
      return typeof v === "string" && v.trim() ? v.trim() : null;
    };
    if (!isLink && !file) {
      setError("Elige el archivo que quieres compartir.");
      return;
    }

    const body: SubmitBody = {
      courseId,
      ...(text("curriculumId") ? { curriculumId: text("curriculumId") } : {}),
      kind,
      title: text("title") ?? "",
      description: text("description"),
      period: text("period"),
      ...(isLink
        ? { authorship: "external", url: text("url") }
        : {
            authorship: who,
            authorName: text("authorName"),
            license:
              who === "own" || who === "third_party"
                ? (text("license") as SubmitBody["license"])
                : null,
            source: text("source"),
            instructorName: text("instructorName"),
            permissionEvidence: text("permissionEvidence"),
            file: file ? { name: file.name, size: file.size } : null,
          }),
    };

    setError("");
    setProgress(0);
    const outcome = await submitResource(
      body,
      isLink ? null : file,
      setProgress,
    );
    setProgress(null);
    if ("error" in outcome) {
      setError(outcome.error);
      return;
    }
    setResult(outcome.status);
    router.refresh();
  }

  if (access === "loading") {
    return <p className="text-sm text-muted-foreground">Cargando…</p>;
  }
  if (access === "anonymous") {
    return (
      <Notice>
        Para aportar necesitas una cuenta de estudiante verificada.{" "}
        <Link
          href="/ingresar"
          className="font-medium underline underline-offset-4"
        >
          Inicia sesión
        </Link>{" "}
        o{" "}
        <Link
          href="/registro"
          className="font-medium underline underline-offset-4"
        >
          crea una cuenta
        </Link>{" "}
        con tu correo institucional.
      </Notice>
    );
  }
  if (access === "not-allowed") {
    return (
      <Notice>
        Solo los estudiantes verificados pueden aportar. Para verificarte, crea
        una cuenta con tu correo institucional (por ahora, @utec.edu.pe).
      </Notice>
    );
  }

  if (result) {
    return (
      <output className="flex flex-col gap-3 rounded-lg border border-success/50 bg-card p-5 text-sm">
        <p className="font-medium text-base">
          {result === "approved"
            ? "Listo: tu recurso ya está publicado."
            : "¡Gracias! Tu recurso quedó en revisión."}
        </p>
        <p className="text-muted-foreground">
          {result === "approved"
            ? "Ya aparece en la página del curso."
            : "Un moderador lo revisará pronto. Puedes seguir su estado en tu perfil, en «Mis aportes»."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/cursos/${courseId}#recursos`}
            className={buttonVariants()}
          >
            Volver al curso
          </Link>
          <Button
            variant="outline"
            onClick={() => {
              setResult(null);
              setFile(null);
            }}
          >
            Aportar otro
          </Button>
        </div>
      </output>
    );
  }

  const busy = progress !== null;

  return (
    <form onSubmit={onSubmit} aria-busy={busy}>
      <FieldGroup>
        {appearances.length > 0 && (
          <Field>
            <FieldLabel htmlFor="curriculumId">
              ¿Para qué malla es?{" "}
              <span className="font-normal text-muted-foreground">
                (opcional)
              </span>
            </FieldLabel>
            <select
              id="curriculumId"
              name="curriculumId"
              defaultValue={selectedCurriculumId ?? ""}
              className={cn(inputClass, "h-11")}
            >
              <option value="">Cualquier malla</option>
              {appearances.map((appearance) => (
                <option
                  key={appearance.curriculum.id}
                  value={appearance.curriculum.id}
                >
                  {appearanceLabel(appearance, appearances)}
                </option>
              ))}
            </select>
            <FieldDescription>
              Déjalo en «Cualquier malla» si sirve para todas.
            </FieldDescription>
          </Field>
        )}
        <Field>
          <FieldLabel htmlFor="kind">¿Qué compartes?</FieldLabel>
          <select
            id="kind"
            value={kind}
            onChange={(e) => onKind(e.target.value as ResourceKind)}
            className={cn(inputClass, "h-10")}
          >
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </Field>

        <FieldSet>
          <FieldLegend variant="label">¿Cómo lo compartes?</FieldLegend>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(DELIVERY) as Delivery[]).map((d) => {
              const { label, Icon } = DELIVERY[d];
              return (
                <label
                  key={d}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                    delivery === d
                      ? "border-foreground bg-muted/50"
                      : "text-muted-foreground hover:bg-muted/40",
                  )}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={d}
                    checked={delivery === d}
                    onChange={() => {
                      setDelivery(d);
                      setError("");
                    }}
                    className="sr-only"
                  />
                  <Icon aria-hidden className="size-4" />
                  {label}
                </label>
              );
            })}
          </div>
        </FieldSet>

        <Field>
          <FieldLabel htmlFor="title">Título</FieldLabel>
          <Input
            id="title"
            name="title"
            required
            minLength={3}
            maxLength={160}
            placeholder={
              isLink ? "Clase grabada: árboles AVL" : "Semana 3: recursión"
            }
          />
        </Field>

        {isLink ? (
          <Field>
            <FieldLabel htmlFor="url">Enlace</FieldLabel>
            <Input
              id="url"
              name="url"
              type="url"
              required
              maxLength={500}
              placeholder="https://"
            />
            <FieldDescription>
              Un video, un simulador, el sílabo en la web de la universidad o un
              libro abierto. Que cualquiera pueda abrirlo sin pedir acceso, y
              nunca una copia de material ajeno.
            </FieldDescription>
          </Field>
        ) : (
          <FieldSet>
            <FieldLegend variant="label">¿Quién lo hizo?</FieldLegend>
            <div className="flex flex-col gap-2">
              {options.map((a) => (
                <label
                  key={a}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-lg border p-3 text-sm transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                    who === a
                      ? "border-foreground bg-muted/50"
                      : "hover:bg-muted/40",
                  )}
                >
                  <input
                    type="radio"
                    name="authorship"
                    value={a}
                    checked={who === a}
                    onChange={() => setAuthorship(a)}
                    aria-label={AUTHORSHIP[a].label}
                    aria-describedby={`authorship-${a}`}
                    className="mt-0.5 size-4 accent-foreground"
                  />
                  <span className="flex flex-col gap-0.5">
                    <span aria-hidden className="font-medium">
                      {AUTHORSHIP[a].label}
                    </span>
                    <span
                      id={`authorship-${a}`}
                      className="text-muted-foreground"
                    >
                      {AUTHORSHIP[a].hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </FieldSet>
        )}

        {!isLink && who === "own" && (
          <Field>
            <FieldLabel htmlFor="authorName">
              Cómo quieres que te citen{" "}
              <span className="font-normal text-muted-foreground">
                (opcional)
              </span>
            </FieldLabel>
            <Input id="authorName" name="authorName" maxLength={120} />
            <FieldDescription>
              Si lo dejas vacío, se muestra tu nombre de usuario.
            </FieldDescription>
          </Field>
        )}

        {!isLink && who === "third_party" && (
          <>
            <Field>
              <FieldLabel htmlFor="authorName">Autor original</FieldLabel>
              <Input
                id="authorName"
                name="authorName"
                required
                maxLength={120}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="source">Fuente</FieldLabel>
              <Input
                id="source"
                name="source"
                required
                maxLength={300}
                placeholder="Enlace o referencia de donde proviene"
              />
            </Field>
          </>
        )}

        {!isLink && (who === "own" || who === "third_party") && (
          <Field>
            <FieldLabel htmlFor="license">Licencia</FieldLabel>
            <select
              id="license"
              name="license"
              required
              defaultValue="cc-by-4.0"
              className={cn(inputClass, "h-10")}
            >
              {OPEN_LICENSES.map((l) => (
                <option key={l} value={l}>
                  {LICENSE_LABEL[l]}
                </option>
              ))}
            </select>
            <FieldDescription>
              {who === "own"
                ? "CC BY permite reutilizarlo citándote; NC impide el uso comercial; SA exige compartir igual."
                : "Debe ser la misma licencia del material original."}
            </FieldDescription>
          </Field>
        )}

        {!isLink && who === "institution" && (
          <Field>
            <FieldLabel htmlFor="source">De dónde lo obtuviste</FieldLabel>
            <Input
              id="source"
              name="source"
              required
              maxLength={300}
              placeholder="Canvas UTEC, 2025-1"
            />
          </Field>
        )}

        {!isLink && who === "instructor" && (
          <>
            <Field>
              <FieldLabel htmlFor="instructorName">Docente</FieldLabel>
              <Input
                id="instructorName"
                name="instructorName"
                required
                maxLength={120}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="permissionEvidence">
                ¿Cómo dio su permiso?
              </FieldLabel>
              <textarea
                id="permissionEvidence"
                name="permissionEvidence"
                required
                minLength={15}
                maxLength={1000}
                rows={3}
                placeholder="Ej.: correo del 12/03/2025 en el que autoriza compartir las diapositivas"
                className={inputClass}
              />
              <FieldDescription>
                Solo lo ven los moderadores. Sin permiso del docente, el
                material de clase no se publica.
              </FieldDescription>
            </Field>
          </>
        )}

        {!isLink && (
          <Field>
            <FieldLabel htmlFor="file">Archivo</FieldLabel>
            <input
              id="file"
              type="file"
              accept={ACCEPT}
              required
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
              className={cn(
                inputClass,
                "file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-2.5 file:py-1 file:text-sm file:font-medium",
              )}
            />
            <FieldDescription>
              PDF, imágenes, Word, PowerPoint, Excel o ZIP, hasta{" "}
              {MAX_UPLOAD_MB} MB.
              {file &&
                ` Seleccionado: ${file.name} (${formatSize(file.size)}).`}
            </FieldDescription>
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
          <Field>
            <FieldLabel htmlFor="description">
              Descripción{" "}
              <span className="font-normal text-muted-foreground">
                (opcional)
              </span>
            </FieldLabel>
            <textarea
              id="description"
              name="description"
              maxLength={2000}
              rows={2}
              className={inputClass}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="period">
              Período{" "}
              <span className="font-normal text-muted-foreground">
                (opcional)
              </span>
            </FieldLabel>
            <Input
              id="period"
              name="period"
              maxLength={10}
              pattern="\d{4}-[0-9A-Za-z]{1,3}"
              title="Año-ciclo, por ejemplo 2025-1"
              placeholder="2025-1"
            />
          </Field>
        </div>

        <label className="flex gap-3 text-sm">
          <input
            type="checkbox"
            required
            className="mt-0.5 size-4 shrink-0 accent-foreground"
          />
          <span className="text-muted-foreground">
            Confirmo que puedo compartir este material en estas condiciones y
            que no incluye datos personales (notas, DNI, correos).
          </span>
        </label>

        {busy && (
          <div className="flex flex-col gap-1.5">
            <div
              role="progressbar"
              aria-label="Subiendo archivo"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              className="h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full bg-highlight transition-[width] duration-200"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {progress < 1
                ? `Subiendo… ${Math.round(progress * 100)} %`
                : "Comprobando el archivo…"}
            </p>
          </div>
        )}

        <FormError message={error} />
        <Button type="submit" disabled={busy} className="min-h-11">
          {busy ? "Enviando…" : "Enviar a revisión"}
        </Button>
      </FieldGroup>
    </form>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
      {children}
    </p>
  );
}
