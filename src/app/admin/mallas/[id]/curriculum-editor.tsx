"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { OriginBadge, StatusBadge } from "@/components/brand/curriculum-badges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import {
  apiErrorMessage,
  byTerm,
  type CurriculumEntry,
  type CurriculumView,
  curriculumHref,
  KIND_LABEL,
} from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { numberOrNull, selectClass, textOrNull } from "../../admin-gate";
import { Labeled, QuickForm } from "../../quick-form";
import { ElectivesEditor } from "./electives-editor";

const FAILED = "No se pudo guardar. Inténtalo de nuevo.";

export function CurriculumEditor({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [curriculum, setCurriculum] = useState<CurriculumView | null>(null);
  const [missing, setMissing] = useState(false);

  const reload = useCallback(async () => {
    const { data } = await api.GET("/api/admin/academic/curricula/{id}", {
      params: { path: { id } },
    });
    if (data) setCurriculum(data);
    else setMissing(true);
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (missing) {
    return <p className="text-sm text-destructive">No existe esta malla.</p>;
  }
  if (!curriculum) {
    return (
      <SkeletonRegion label="Cargando el editor de la malla" className="gap-8">
        <div className="space-y-2">
          <Skeleton className="h-5 w-72" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-9 w-40" />
        </div>
        <SkeletonCard className="flex flex-col gap-3 rounded-lg p-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-2/3" />
        </SkeletonCard>
        <SkeletonCard className="flex flex-col gap-3 rounded-lg p-4">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-11 w-full" />
        </SkeletonCard>
        <div className="space-y-3">
          <Skeleton className="h-5 w-44" />
          <SkeletonCard className="h-24 rounded-lg" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-5 w-24" />
          <SkeletonCard className="flex flex-col divide-y rounded-lg">
            <Skeleton className="m-3 h-5 w-3/4" />
            <Skeleton className="m-3 h-5 w-2/3" />
            <Skeleton className="m-3 h-5 w-4/5" />
          </SkeletonCard>
        </div>
      </SkeletonRegion>
    );
  }

  const terms = Math.max(curriculum.terms, 1);
  const columns = byTerm(curriculum.entries, terms);

  return (
    <div className="flex flex-col gap-8">
      <Header curriculum={curriculum} reload={reload} />
      <Details curriculum={curriculum} reload={reload} />
      <ElectivesEditor curriculum={curriculum} reload={reload} />

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Agregar a la malla</h2>
        <AddEntry curriculum={curriculum} reload={reload} />
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-semibold">Cursos ({curriculum.entries.length})</h2>
        {curriculum.entries.length === 0 && (
          <p className="text-sm text-muted-foreground">Aún no hay cursos.</p>
        )}
        {columns.map((entries, i) =>
          entries.length === 0 ? null : (
            <div key={`ciclo-${i + 1}`} className="flex flex-col gap-2">
              <h3 className="text-sm font-medium text-muted-foreground">
                Ciclo {i + 1}
              </h3>
              <ul className="flex flex-col divide-y rounded-lg border">
                {entries.map((entry) => (
                  <EntryRow
                    key={entry.id}
                    entry={entry}
                    curriculum={curriculum}
                    reload={reload}
                  />
                ))}
              </ul>
            </div>
          ),
        )}
      </section>
    </div>
  );
}

type Props = { curriculum: CurriculumView; reload: () => Promise<void> };

function Header({ curriculum, reload }: Props) {
  const [error, setError] = useState("");
  const published = curriculum.status === "published";
  const href = curriculumHref(
    curriculum.university.slug,
    curriculum.program.slug,
    curriculum.slug,
  );

  async function toggle() {
    setError("");
    const { error } = await api.PATCH("/api/admin/academic/curricula/{id}", {
      params: { path: { id: curriculum.id } },
      body: { status: published ? "draft" : "published" },
    });
    if (error) setError(apiErrorMessage(error, FAILED));
    await reload();
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">
        {curriculum.university.name} · {curriculum.program.name}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          {curriculum.name}
        </h1>
        <StatusBadge status={curriculum.status} />
        <OriginBadge origin={curriculum.origin} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          variant={published ? "outline" : "default"}
          onClick={toggle}
        >
          {published ? "Volver a borrador" : "Publicar"}
        </Button>
        {published && (
          <Link href={href} className="text-sm underline underline-offset-4">
            Ver página pública
          </Link>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function Details({ curriculum, reload }: Props) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-semibold">Datos de la malla</h2>
      <QuickForm
        key={curriculum.updatedAt}
        submitLabel="Guardar datos"
        onSubmit={async (form) => {
          const { error } = await api.PATCH(
            "/api/admin/academic/curricula/{id}",
            {
              params: { path: { id: curriculum.id } },
              body: {
                name: String(form.get("name")),
                validFrom: numberOrNull(form.get("validFrom")),
                notes: textOrNull(form.get("notes")),
                origin: form.get("origin") as CurriculumView["origin"],
                sourceUrl: textOrNull(form.get("sourceUrl")),
              },
            },
          );
          if (error) return apiErrorMessage(error, FAILED);
          await reload();
          return null;
        }}
      >
        <Labeled label="Nombre">
          <Input name="name" required defaultValue={curriculum.name} />
        </Labeled>
        <Labeled label="Vigente desde" className="w-28">
          <Input
            name="validFrom"
            type="number"
            defaultValue={curriculum.validFrom ?? ""}
          />
        </Labeled>
        <Labeled label="Origen">
          <select
            name="origin"
            defaultValue={curriculum.origin}
            className={selectClass}
          >
            <option value="community">Comunitaria</option>
            <option value="official">Oficial (requiere fuente)</option>
          </select>
        </Labeled>
        <Labeled label="Fuente oficial (URL)" className="min-w-64 flex-1">
          <Input
            name="sourceUrl"
            type="url"
            placeholder="https://"
            defaultValue={curriculum.sourceUrl ?? ""}
          />
        </Labeled>
        <Labeled label="Notas (públicas)" className="w-full">
          <textarea
            name="notes"
            rows={3}
            defaultValue={curriculum.notes ?? ""}
            className="rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          />
        </Labeled>
      </QuickForm>
    </section>
  );
}

function AddEntry({ curriculum, reload }: Props) {
  const [slot, setSlot] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 text-sm">
        <Button
          size="sm"
          variant={slot ? "ghost" : "secondary"}
          onClick={() => setSlot(false)}
        >
          Curso
        </Button>
        <Button
          size="sm"
          variant={slot ? "secondary" : "ghost"}
          onClick={() => setSlot(true)}
        >
          Espacio de electivo
        </Button>
      </div>
      <QuickForm
        submitLabel="Agregar"
        onSubmit={async (form) => {
          const { error } = await api.POST(
            "/api/admin/academic/curricula/{id}/entries",
            {
              params: { path: { id: curriculum.id } },
              body: slot
                ? {
                    label: String(form.get("label")),
                    kind: "elective",
                    term: Number(form.get("term")),
                    credits: numberOrNull(form.get("credits")),
                  }
                : {
                    courseName: String(form.get("courseName")),
                    courseCode: textOrNull(form.get("courseCode")),
                    kind: form.get("kind") as CurriculumEntry["kind"],
                    term: Number(form.get("term")),
                    credits: numberOrNull(form.get("credits")),
                  },
            },
          );
          if (error) return apiErrorMessage(error, FAILED);
          await reload();
          return null;
        }}
      >
        {slot ? (
          <Labeled label="Nombre del espacio" className="min-w-48 flex-1">
            <Input name="label" required placeholder="Electivo 1" />
          </Labeled>
        ) : (
          <>
            <Labeled label="Curso" className="min-w-56 flex-1">
              <Input name="courseName" required placeholder="Programación I" />
            </Labeled>
            <Labeled label="Código" className="w-28">
              <Input name="courseCode" placeholder="CS1111" />
            </Labeled>
            <Labeled label="Tipo">
              <select name="kind" className={selectClass}>
                <option value="required">Obligatorio</option>
                <option value="elective">Electivo</option>
              </select>
            </Labeled>
          </>
        )}
        <Labeled label="Ciclo" className="w-20">
          <Input
            name="term"
            type="number"
            min={1}
            max={14}
            required
            defaultValue={1}
          />
        </Labeled>
        <Labeled label="Créditos" className="w-20">
          <Input name="credits" type="number" min={0} max={30} />
        </Labeled>
      </QuickForm>
      <p className="text-xs text-muted-foreground">
        Si el curso ya existe en la universidad (mismo código o mismo nombre),
        se reutiliza.
      </p>
    </div>
  );
}

function EntryRow({
  entry,
  curriculum,
  reload,
}: {
  entry: CurriculumEntry;
} & Props) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const names = new Map(curriculum.entries.map((e) => [e.id, e.name]));

  async function remove() {
    const { error } = await api.DELETE(
      "/api/admin/academic/curricula/{id}/entries/{entryId}",
      { params: { path: { id: curriculum.id, entryId: entry.id } } },
    );
    if (error) setError(apiErrorMessage(error, FAILED));
    await reload();
  }

  return (
    <li className="flex flex-col gap-2 p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="font-medium">
            {entry.name}
            {entry.code && (
              <span className="text-muted-foreground"> · {entry.code}</span>
            )}
          </span>
          <span className="text-xs text-muted-foreground">
            {KIND_LABEL[entry.kind]}
            {entry.isSlot ? " (espacio)" : ""}
            {entry.credits != null
              ? ` · ${entry.credits} cr.`
              : " · sin créditos"}
            {entry.prerequisites.length > 0 &&
              ` · requiere ${entry.prerequisites.map((p) => names.get(p)).join(", ")}`}
            {entry.minCredits ? ` · ${entry.minCredits} cr. aprobados` : ""}
          </span>
        </div>
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Cerrar" : "Editar"}
          </Button>
          {confirmDelete ? (
            <Button size="sm" variant="destructive" onClick={remove}>
              Confirmar
            </Button>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmDelete(true)}
            >
              Quitar
            </Button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {editing && (
        <EntryEditor
          entry={entry}
          curriculum={curriculum}
          reload={async () => {
            await reload();
            setEditing(false);
          }}
        />
      )}
    </li>
  );
}

function EntryEditor({
  entry,
  curriculum,
  reload,
}: { entry: CurriculumEntry } & Props) {
  const [term, setTerm] = useState(entry.term);
  // La descripción es del curso (no de la malla) y no viene en la vista de la malla.
  const [description, setDescription] = useState<string | null>();
  useEffect(() => {
    if (!entry.courseId) return;
    let alive = true;
    api
      .GET("/api/admin/academic/courses/{id}", {
        params: { path: { id: entry.courseId } },
      })
      .then(({ data }) => alive && setDescription(data?.description ?? null));
    return () => {
      alive = false;
    };
  }, [entry.courseId]);
  const candidates = curriculum.entries
    .filter((e) => e.id !== entry.id && e.term < term)
    .sort((a, b) => a.term - b.term || a.position - b.position);

  return (
    <QuickForm
      submitLabel="Guardar"
      className="rounded-md bg-muted/40 p-3"
      onSubmit={async (form) => {
        const path = { id: curriculum.id, entryId: entry.id };

        if (entry.courseId) {
          const name = String(form.get("name")).trim();
          const code = textOrNull(form.get("code"));
          const newDescription = textOrNull(form.get("description"));
          if (
            name !== entry.name ||
            code !== entry.code ||
            (description !== undefined && newDescription !== description)
          ) {
            const { error } = await api.PATCH(
              "/api/admin/academic/courses/{id}",
              {
                params: { path: { id: entry.courseId } },
                body: {
                  name,
                  code,
                  ...(description !== undefined && {
                    description: newDescription,
                  }),
                },
              },
            );
            if (error) return apiErrorMessage(error, FAILED);
          }
        }

        const requires = form.getAll("requires").map(String);
        const savePrerequisites = () =>
          api.PUT(
            "/api/admin/academic/curricula/{id}/entries/{entryId}/prerequisites",
            { params: { path }, body: { requires } },
          );
        const saveEntry = () =>
          api.PATCH("/api/admin/academic/curricula/{id}/entries/{entryId}", {
            params: { path },
            body: {
              term,
              credits: numberOrNull(form.get("credits")),
              minCredits: numberOrNull(form.get("minCredits")),
              kind: form.get("kind") as CurriculumEntry["kind"],
            },
          });

        // Al adelantar un curso, primero se quitan los prerrequisitos que dejarían de valer.
        const steps =
          term < entry.term
            ? [savePrerequisites, saveEntry]
            : [saveEntry, savePrerequisites];
        for (const step of steps) {
          const { error } = await step();
          if (error) return apiErrorMessage(error, FAILED);
        }
        await reload();
        return null;
      }}
    >
      {entry.courseId && (
        <>
          <Labeled label="Nombre del curso" className="min-w-56 flex-1">
            <Input name="name" required defaultValue={entry.name} />
          </Labeled>
          <Labeled label="Código" className="w-28">
            <Input name="code" defaultValue={entry.code ?? ""} />
          </Labeled>
          <Labeled
            label="Descripción del curso (se ve en su ficha y en todas sus mallas)"
            className="w-full"
          >
            {description === undefined ? (
              <SkeletonRegion label="Cargando la descripción del curso">
                <Skeleton className="h-24 w-full rounded-md border" />
              </SkeletonRegion>
            ) : (
              <textarea
                name="description"
                maxLength={4000}
                rows={3}
                defaultValue={description ?? ""}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            )}
          </Labeled>
        </>
      )}
      <Labeled label="Ciclo" className="w-20">
        <Input
          type="number"
          min={1}
          max={14}
          value={term}
          onChange={(e) => setTerm(Number(e.target.value) || 1)}
        />
      </Labeled>
      <Labeled label="Créditos" className="w-20">
        <Input
          name="credits"
          type="number"
          min={0}
          max={30}
          defaultValue={entry.credits ?? ""}
        />
      </Labeled>
      <Labeled label="Créd. aprobados mín." className="w-36">
        <Input
          name="minCredits"
          type="number"
          min={1}
          max={400}
          defaultValue={entry.minCredits ?? ""}
        />
      </Labeled>
      <Labeled label="Tipo">
        <select
          name="kind"
          defaultValue={entry.kind}
          disabled={entry.isSlot}
          className={selectClass}
        >
          <option value="required">Obligatorio</option>
          <option value="elective">Electivo</option>
        </select>
      </Labeled>
      {entry.isSlot && <input type="hidden" name="kind" value="elective" />}

      <fieldset className="flex w-full flex-col gap-1">
        <legend className="mb-1 text-xs text-muted-foreground">
          Prerrequisitos (cursos de ciclos anteriores; se exigen todos)
        </legend>
        {candidates.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No hay cursos en ciclos anteriores.
          </p>
        ) : (
          <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {candidates.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="requires"
                  value={c.id}
                  defaultChecked={entry.prerequisites.includes(c.id)}
                />
                <span>
                  {c.name}{" "}
                  <span className="text-muted-foreground">(c{c.term})</span>
                </span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
    </QuickForm>
  );
}
