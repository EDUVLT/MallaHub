"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CurriculumView } from "@/lib/api/academic";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { selectClass } from "../../admin-gate";
import { Labeled, QuickForm } from "../../quick-form";

type Props = { curriculum: CurriculumView; reload: () => Promise<void> };
const FAILED = "No se pudo guardar. Inténtalo de nuevo.";

export function ElectivesEditor({ curriculum, reload }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    { id: string; code: string | null; name: string }[]
  >([]);
  const [error, setError] = useState("");
  async function search() {
    if (query.trim().length < 2) return;
    const { data } = await api.GET(
      "/api/admin/academic/universities/{university}/courses",
      {
        params: {
          path: { university: curriculum.university.slug },
          query: { query: query.trim() },
        },
      },
    );
    if (data) setResults(data);
    else setError("No pudimos buscar cursos.");
  }
  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="font-semibold">Grupos de electivos</h2>
        <QuickForm
          submitLabel="Crear grupo"
          onSubmit={async (form) => {
            const { error } = await api.POST(
              "/api/admin/academic/curricula/{id}/elective-groups",
              {
                params: { path: { id: curriculum.id } },
                body: {
                  name: String(form.get("name")),
                  kind: form.get("kind") as "free" | "restricted",
                  description: String(form.get("description") || ""),
                },
              },
            );
            if (error) return apiErrorMessage(error, FAILED);
            await reload();
            return null;
          }}
        >
          <Labeled label="Nombre" className="min-w-48 flex-1">
            <Input name="name" required maxLength={80} />
          </Labeled>
          <Labeled label="Tipo">
            <select name="kind" className={selectClass}>
              <option value="restricted">Con opciones</option>
              <option value="free">Libre</option>
            </select>
          </Labeled>
          <Labeled label="Descripción" className="min-w-48 flex-1">
            <Input name="description" maxLength={2000} />
          </Labeled>
        </QuickForm>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-end gap-2">
          <Labeled label="Buscar curso existente" className="min-w-52 flex-1">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={20}
              placeholder="Nombre o código"
            />
          </Labeled>
          <Button type="button" variant="outline" onClick={search}>
            Buscar
          </Button>
        </div>
        {results.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Resultados: {results.map((c) => `${c.name} (${c.id})`).join(" · ")}
          </p>
        )}
        {curriculum.electiveGroups.map((group) => (
          <div key={group.id} className="rounded-lg border bg-card p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-medium">{group.name}</h3>
                <p className="text-muted-foreground">
                  {group.kind === "free"
                    ? "Libre: cualquier curso de la universidad"
                    : "Opciones definidas"}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  const { error } = await api.DELETE(
                    "/api/admin/academic/curricula/{id}/elective-groups/{groupId}",
                    {
                      params: {
                        path: { id: curriculum.id, groupId: group.id },
                      },
                    },
                  );
                  if (error) setError(apiErrorMessage(error, FAILED));
                  else await reload();
                }}
              >
                Eliminar grupo
              </Button>
            </div>
            <QuickForm
              key={`${group.id}-${group.name}`}
              submitLabel="Guardar grupo"
              className="mt-3"
              onSubmit={async (form) => {
                const { error } = await api.PATCH(
                  "/api/admin/academic/curricula/{id}/elective-groups/{groupId}",
                  {
                    params: { path: { id: curriculum.id, groupId: group.id } },
                    body: {
                      name: String(form.get("name")),
                      kind: form.get("kind") as "free" | "restricted",
                      description: String(form.get("description") || ""),
                    },
                  },
                );
                if (error) return apiErrorMessage(error, FAILED);
                await reload();
                return null;
              }}
            >
              <Labeled label="Nombre">
                <Input name="name" required defaultValue={group.name} />
              </Labeled>
              <Labeled label="Tipo">
                <select
                  name="kind"
                  defaultValue={group.kind}
                  className={selectClass}
                >
                  <option value="restricted">Con opciones</option>
                  <option value="free">Libre</option>
                </select>
              </Labeled>
              <Labeled label="Descripción" className="min-w-48 flex-1">
                <Input
                  name="description"
                  defaultValue={group.description ?? ""}
                />
              </Labeled>
            </QuickForm>
            {group.kind === "restricted" && (
              <div className="mt-4 flex flex-col gap-2">
                <h4 className="font-medium">Opciones</h4>
                <QuickForm
                  submitLabel="Agregar opción"
                  onSubmit={async (form) => {
                    const { error } = await api.POST(
                      "/api/admin/academic/curricula/{id}/elective-groups/{groupId}/options",
                      {
                        params: {
                          path: { id: curriculum.id, groupId: group.id },
                        },
                        body: {
                          courseId:
                            String(form.get("courseId") || "") || undefined,
                          name: String(form.get("name") || "") || undefined,
                          code: String(form.get("code") || "") || undefined,
                          credits: form.get("credits")
                            ? Number(form.get("credits"))
                            : null,
                          requires: form.getAll("requires").map(String),
                        },
                      },
                    );
                    if (error) return apiErrorMessage(error, FAILED);
                    await reload();
                    return null;
                  }}
                >
                  <Labeled label="Curso existente">
                    <select name="courseId" className={selectClass}>
                      <option value="">Crear curso nuevo</option>
                      {results.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} · {c.code ?? "sin código"}
                        </option>
                      ))}
                    </select>
                  </Labeled>
                  <Labeled label="Nombre nuevo">
                    <Input name="name" />
                  </Labeled>
                  <Labeled label="Código">
                    <Input name="code" maxLength={20} />
                  </Labeled>
                  <Labeled label="Créditos">
                    <Input name="credits" type="number" min={0} max={30} />
                  </Labeled>
                  <Labeled label="Prerrequisitos (varios)">
                    <select name="requires" multiple className={selectClass}>
                      {curriculum.entries.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </select>
                  </Labeled>
                </QuickForm>
                <ul className="divide-y">
                  {group.options.map((option) => (
                    <li
                      key={option.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <span>
                        {option.name}{" "}
                        {option.credits != null && `· ${option.credits} cr`}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <QuickForm
                          submitLabel="Guardar opción"
                          onSubmit={async (form) => {
                            const { error } = await api.PATCH(
                              "/api/admin/academic/curricula/{id}/elective-groups/{groupId}/options/{optionId}",
                              {
                                params: {
                                  path: {
                                    id: curriculum.id,
                                    groupId: group.id,
                                    optionId: option.id,
                                  },
                                },
                                body: {
                                  credits: form.get("credits")
                                    ? Number(form.get("credits"))
                                    : null,
                                  requires: form.getAll("requires").map(String),
                                },
                              },
                            );
                            if (error) return apiErrorMessage(error, FAILED);
                            await reload();
                            return null;
                          }}
                        >
                          <Labeled label="Créditos">
                            <Input
                              name="credits"
                              type="number"
                              min={0}
                              max={30}
                              defaultValue={option.credits ?? ""}
                            />
                          </Labeled>
                          <Labeled label="Prerrequisitos">
                            <select
                              name="requires"
                              multiple
                              defaultValue={option.requires}
                              className={selectClass}
                            >
                              {curriculum.entries.map((e) => (
                                <option key={e.id} value={e.id}>
                                  {e.name}
                                </option>
                              ))}
                            </select>
                          </Labeled>
                        </QuickForm>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={async () => {
                            const { error } = await api.DELETE(
                              "/api/admin/academic/curricula/{id}/elective-groups/{groupId}/options/{optionId}",
                              {
                                params: {
                                  path: {
                                    id: curriculum.id,
                                    groupId: group.id,
                                    optionId: option.id,
                                  },
                                },
                              },
                            );
                            if (error) setError(apiErrorMessage(error, FAILED));
                            else await reload();
                          }}
                        >
                          Quitar
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
        <h3 className="font-medium">Asignar espacios</h3>
        <ul className="flex flex-col gap-2">
          {curriculum.entries
            .filter((e) => e.isSlot && e.kind === "elective")
            .map((slot) => (
              <li
                key={slot.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3 text-sm"
              >
                <span>{slot.name}</span>
                <select
                  aria-label={`Grupo de ${slot.name}`}
                  value={slot.electiveGroupId ?? ""}
                  className={selectClass}
                  onChange={async (event) => {
                    const { error } = await api.PUT(
                      "/api/admin/academic/curricula/{id}/entries/{entryId}/elective-group",
                      {
                        params: {
                          path: { id: curriculum.id, entryId: slot.id },
                        },
                        body: { electiveGroupId: event.target.value || null },
                      },
                    );
                    if (error) setError(apiErrorMessage(error, FAILED));
                    else await reload();
                  }}
                >
                  <option value="">Sin grupo</option>
                  {curriculum.electiveGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </li>
            ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Concentraciones</h2>
        <QuickForm
          submitLabel="Crear concentración"
          onSubmit={async (form) => {
            const { error } = await api.POST(
              "/api/admin/academic/curricula/{id}/concentrations",
              {
                params: { path: { id: curriculum.id } },
                body: {
                  name: String(form.get("name")),
                  description: String(form.get("description") || ""),
                  requiredCredits: Number(form.get("requiredCredits")),
                  courseIds: form.getAll("courseIds").map(String),
                },
              },
            );
            if (error) return apiErrorMessage(error, FAILED);
            await reload();
            return null;
          }}
        >
          <Labeled label="Nombre">
            <Input name="name" required />
          </Labeled>
          <Labeled label="Créditos requeridos">
            <Input
              name="requiredCredits"
              type="number"
              min={1}
              max={400}
              required
            />
          </Labeled>
          <Labeled label="Descripción">
            <Input name="description" />
          </Labeled>
          <Labeled label="Cursos (varios)">
            <select name="courseIds" multiple className={selectClass}>
              {[
                ...curriculum.entries
                  .filter(
                    (e): e is typeof e & { courseId: string } => !!e.courseId,
                  )
                  .map((e) => ({ id: e.courseId, name: e.name })),
                ...curriculum.electiveGroups.flatMap((g) =>
                  g.options.map((o) => ({ id: o.courseId, name: o.name })),
                ),
              ].map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Labeled>
        </QuickForm>
        {curriculum.concentrations.map((c) => (
          <div
            key={c.id}
            className="flex flex-col gap-2 rounded-lg border p-3 text-sm"
          >
            <span>
              {c.name} · {c.requiredCredits} cr ·{" "}
              {c.courses.map((course) => course.name).join(", ")}
            </span>
            <QuickForm
              submitLabel="Guardar concentración"
              onSubmit={async (form) => {
                const { error } = await api.PATCH(
                  "/api/admin/academic/curricula/{id}/concentrations/{concentrationId}",
                  {
                    params: {
                      path: { id: curriculum.id, concentrationId: c.id },
                    },
                    body: {
                      name: String(form.get("name")),
                      description: String(form.get("description") || ""),
                      requiredCredits: Number(form.get("requiredCredits")),
                      courseIds: form.getAll("courseIds").map(String),
                    },
                  },
                );
                if (error) return apiErrorMessage(error, FAILED);
                await reload();
                return null;
              }}
            >
              <Labeled label="Nombre">
                <Input name="name" defaultValue={c.name} required />
              </Labeled>
              <Labeled label="Créditos requeridos">
                <Input
                  name="requiredCredits"
                  type="number"
                  min={1}
                  max={400}
                  defaultValue={c.requiredCredits}
                  required
                />
              </Labeled>
              <Labeled label="Descripción">
                <Input name="description" defaultValue={c.description ?? ""} />
              </Labeled>
              <Labeled label="Cursos">
                <select
                  name="courseIds"
                  multiple
                  defaultValue={c.courses.map((course) => course.courseId)}
                  className={selectClass}
                >
                  {[
                    ...curriculum.entries
                      .filter(
                        (e): e is typeof e & { courseId: string } =>
                          !!e.courseId,
                      )
                      .map((e) => ({ id: e.courseId, name: e.name })),
                    ...curriculum.electiveGroups.flatMap((g) =>
                      g.options.map((o) => ({ id: o.courseId, name: o.name })),
                    ),
                  ].map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </Labeled>
            </QuickForm>
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                const { error } = await api.DELETE(
                  "/api/admin/academic/curricula/{id}/concentrations/{concentrationId}",
                  {
                    params: {
                      path: { id: curriculum.id, concentrationId: c.id },
                    },
                  },
                );
                if (error) setError(apiErrorMessage(error, FAILED));
                else await reload();
              }}
            >
              Eliminar
            </Button>
          </div>
        ))}
      </section>
    </>
  );
}
