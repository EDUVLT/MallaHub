"use client";

import { ArrowRight, GitMerge, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { usePagination } from "@/components/ui/use-pagination";
import { apiErrorMessage, type UniversityList } from "@/lib/api/academic";
import { api } from "@/lib/api/client";

type Course = { id: string; code: string | null; name: string };
type Preview = {
  source: Course;
  destination: Course;
  curricula: { id: string; name: string }[];
  electiveOptions: number;
  duplicateOptions: number;
  concentrationCourses: number;
  duplicateConcentrations: number;
  proposals: number;
  resources: number;
  resourceVotes: number;
  threads: number;
  replies: number;
  chosenPlanEntries: number;
  reports: number;
  conflicts: string[];
};

export function CourseMerge() {
  const [universities, setUniversities] = useState<UniversityList>([]);
  const [university, setUniversity] = useState("");
  const [source, setSource] = useState<Course | null>(null);
  const [destination, setDestination] = useState<Course | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api
      .GET("/api/admin/academic/universities")
      .then(({ data }) => setUniversities(data ?? []));
  }, []);

  async function inspect() {
    if (!source || !destination) return;
    setError("");
    setPreview(null);
    setBusy(true);
    try {
      const { data, error: problem } = await api.POST(
        "/api/admin/academic/courses/merge/preview",
        { body: { sourceId: source.id, destinationId: destination.id } },
      );
      if (problem)
        setError(
          apiErrorMessage(problem, "No pudimos preparar la vista previa."),
        );
      else setPreview(data ?? null);
    } catch {
      setError("No pudimos preparar la vista previa.");
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!preview || preview.conflicts.length) return;
    setBusy(true);
    setError("");
    try {
      const { error: problem } = await api.POST(
        "/api/admin/academic/courses/merge",
        {
          body: {
            sourceId: preview.source.id,
            destinationId: preview.destination.id,
          },
        },
      );
      if (problem) {
        setError(apiErrorMessage(problem, "No pudimos unir los cursos."));
        setPreview(null);
      } else {
        setDone(true);
        setPreview(null);
        setSource(null);
        setDestination(null);
      }
    } catch {
      setError("No pudimos unir los cursos.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="merge-university" className="text-sm font-medium">
          Universidad
        </label>
        <select
          id="merge-university"
          value={university}
          onChange={(event) => {
            setUniversity(event.target.value);
            setSource(null);
            setDestination(null);
            setPreview(null);
          }}
          className="min-h-11 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="">Elige una universidad</option>
          {universities.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      {university && (
        <div className="grid gap-4 md:grid-cols-2">
          <CoursePicker
            university={university}
            title="Curso origen"
            value={source}
            onChange={(course) => {
              setSource(course);
              setPreview(null);
              setDone(false);
            }}
          />
          <CoursePicker
            university={university}
            title="Curso destino"
            value={destination}
            onChange={(course) => {
              setDestination(course);
              setPreview(null);
              setDone(false);
            }}
          />
        </div>
      )}
      {source && destination && (
        <Button
          disabled={busy || source.id === destination.id}
          variant="outline"
          onClick={() => void inspect()}
        >
          <Search aria-hidden /> Ver vista previa
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {done && (
        <output className="text-sm text-success">Los cursos se unieron.</output>
      )}
      {busy && !preview && (
        <SkeletonRegion
          label="Cargando la vista previa"
          className="gap-4 rounded-lg border bg-card p-4 text-sm"
        >
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-5 w-full" />
          <div className="space-y-1 pl-5">
            {Array.from({ length: 7 }, (_, i) => (
              <Skeleton
                // biome-ignore lint/suspicious/noArrayIndexKey: viñetas fijas de relleno
                key={i}
                className="h-5 w-4/5"
              />
            ))}
          </div>
          <Skeleton className="h-11 w-40" />
        </SkeletonRegion>
      )}
      {preview && (
        <section
          aria-labelledby="merge-preview"
          className="space-y-4 rounded-lg border bg-card p-4 text-sm"
        >
          <h2 id="merge-preview" className="font-heading text-lg font-semibold">
            Vista previa
          </h2>
          <p className="flex items-center gap-2 font-medium">
            {preview.source.name} <ArrowRight aria-hidden className="size-4" />{" "}
            {preview.destination.name}
          </p>
          <p>
            El curso origen se borrará. Su código y nombre no reemplazarán los
            del destino.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              {preview.curricula.length} apariciones en mallas:{" "}
              {preview.curricula.map((item) => item.name).join(", ") ||
                "ninguna"}
            </li>
            <li>
              {preview.electiveOptions} opciones de electivos (
              {preview.duplicateOptions} repetidas que se quitarán)
            </li>
            <li>
              {preview.concentrationCourses} cursos de concentraciones (
              {preview.duplicateConcentrations} repetidos que se quitarán)
            </li>
            <li>{preview.proposals} propuestas de electivos</li>
            <li>
              {preview.resources} recursos y {preview.resourceVotes} votos
            </li>
            <li>
              {preview.threads} debates y {preview.replies} respuestas
            </li>
            <li>
              {preview.chosenPlanEntries} elecciones en planes y{" "}
              {preview.reports} reportes de curso
            </li>
          </ul>
          {preview.conflicts.length > 0 ? (
            <p role="alert" className="text-destructive">
              No se puede unir: ambos cursos aparecen en{" "}
              {preview.conflicts.join(", ")}.
            </p>
          ) : (
            <Button disabled={busy} onClick={() => void confirm()}>
              <GitMerge aria-hidden /> Confirmar unión
            </Button>
          )}
        </section>
      )}
    </div>
  );
}

function CoursePicker({
  university,
  title,
  value,
  onChange,
}: {
  university: string;
  title: string;
  value: Course | null;
  onChange: (course: Course | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const paging = usePagination(
    results,
    10,
    `merge-results-${title.replaceAll(" ", "-")}`,
    query,
  );
  async function search() {
    if (query.trim().length < 2) return;
    setLoading(true);
    try {
      const { data } = await api.GET(
        "/api/admin/academic/universities/{university}/courses",
        { params: { path: { university }, query: { query: query.trim() } } },
      );
      setResults(data ?? []);
    } finally {
      setLoading(false);
    }
  }
  return (
    <fieldset className="space-y-2 rounded-lg border p-3">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void search();
        }}
        className="flex gap-2"
      >
        <Input
          aria-label={`Buscar ${title.toLowerCase()}`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Código o nombre"
          maxLength={20}
        />
        <Button
          type="submit"
          variant="outline"
          disabled={loading || query.trim().length < 2}
        >
          <Search aria-hidden />
          <span className="sr-only">Buscar</span>
        </Button>
      </form>
      {value && (
        <p className="text-sm">
          Seleccionado:{" "}
          <strong>
            {value.code ? `${value.code} · ` : ""}
            {value.name}
          </strong>{" "}
          <button
            type="button"
            className="underline"
            onClick={() => onChange(null)}
          >
            Quitar
          </button>
        </p>
      )}
      <ul
        id={`merge-results-${title.replaceAll(" ", "-")}`}
        tabIndex={-1}
        className="max-h-48 space-y-1 overflow-y-auto scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {loading && (
          <li>
            <SkeletonRegion
              label={`Cargando resultados de ${title.toLowerCase()}`}
              className="gap-1"
            >
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton
                  // biome-ignore lint/suspicious/noArrayIndexKey: resultados fijos de relleno
                  key={i}
                  className="h-11 w-full rounded-md"
                />
              ))}
            </SkeletonRegion>
          </li>
        )}
        {!loading &&
          paging.visibleItems.map((course) => (
            <li key={course.id}>
              <button
                type="button"
                onClick={() => onChange(course)}
                className="tap w-full rounded-md px-2 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {course.code ? `${course.code} · ` : ""}
                {course.name}
              </button>
            </li>
          ))}
      </ul>
      {!loading && (
        <Pagination
          label={`resultados de ${title.toLowerCase()}`}
          page={paging.page}
          total={results.length}
          pageSize={10}
          onPageChange={paging.setPage}
        />
      )}
    </fieldset>
  );
}
