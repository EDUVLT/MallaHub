"use client";

import { Copy, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import type { CurriculumView } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { useSession } from "@/lib/auth/client";
import {
  type CopyProgressPreview,
  previewCopyProgress,
} from "@/lib/planner/copy-progress";
import { fromServer, type PlanEntries, STATUS_LABEL } from "@/lib/planner/plan";
import { listLocalPlans, mirrorPlan } from "@/lib/planner/storage";

interface Source {
  curriculumId: string;
  label: string;
  path: string;
  synced: boolean;
}

export function CopyProgress({
  curriculum,
  currentEntries,
  onCopy,
}: {
  curriculum: CurriculumView;
  currentEntries: PlanEntries;
  onCopy: (entries: PlanEntries) => void;
}) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [sources, setSources] = useState<Source[]>([]);
  const [preview, setPreview] = useState<CopyProgressPreview | null>(null);
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const universityPath = `/universidades/${curriculum.university.slug}/`;

  useEffect(() => {
    if (!open) return;
    let active = true;
    const local = listLocalPlans()
      .filter(
        (item) =>
          item.curriculumId !== curriculum.id &&
          item.path.startsWith(universityPath),
      )
      .map(({ curriculumId, label, path }) => ({
        curriculumId,
        label,
        path,
        synced: false,
      }));
    setSources(local);
    if (session?.user.id) {
      api.GET("/api/planner/plans").then(({ data }) => {
        if (!active) return;
        const synced = (data ?? [])
          .filter(
            (item) =>
              item.curriculumId !== curriculum.id &&
              item.path.startsWith(universityPath),
          )
          .map(({ curriculumId, label, path }) => ({
            curriculumId,
            label,
            path,
            synced: true,
          }));
        setSources([
          ...synced,
          ...local.filter(
            (item) =>
              !synced.some((other) => other.curriculumId === item.curriculumId),
          ),
        ]);
      });
    }
    return () => {
      active = false;
    };
  }, [open, curriculum.id, universityPath, session?.user.id]);

  async function selectSource(id: string) {
    setSelected(id);
    setPreview(null);
    setError("");
    const source = sources.find((item) => item.curriculumId === id);
    if (!source) return;
    setBusy(true);
    try {
      const parts = source.path.split("/").filter(Boolean);
      if (parts.length !== 4) throw new Error("Ruta de malla inválida");
      const { data: sourceCurriculum } = await api.GET(
        "/api/academic/universities/{university}/programs/{program}/curricula/{curriculum}",
        {
          params: {
            path: {
              university: parts[1],
              program: parts[2],
              curriculum: parts[3],
            },
          },
        },
      );
      if (!sourceCurriculum)
        throw new Error("No pudimos abrir la malla de origen");
      let entries: PlanEntries | undefined;
      if (source.synced && session?.user.id) {
        const mirror = mirrorPlan.read(id, session.user.id);
        if (mirror?.dirty) entries = mirror.entries;
        else {
          try {
            const { data } = await api.GET(
              "/api/planner/plans/{curriculumId}",
              {
                params: { path: { curriculumId: id } },
              },
            );
            if (data) entries = fromServer(data);
          } catch {
            /* Sin conexión: queda la copia de este usuario. */
          }
          entries ??= mirror?.entries;
        }
      } else
        entries = listLocalPlans().find(
          (item) => item.curriculumId === id,
        )?.entries;
      if (!entries) throw new Error("No pudimos leer el avance de origen");
      setPreview(
        previewCopyProgress(
          sourceCurriculum,
          entries,
          curriculum,
          currentEntries,
        ),
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No pudimos preparar la copia",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Copy aria-hidden /> Copiar avance
      </Button>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setPreview(null);
        }}
        title="Copiar avance desde otra malla"
        className="w-[min(36rem,calc(100vw-2rem))]"
      >
        <p className="flex items-start gap-2 rounded-md bg-muted p-3 text-sm">
          <ShieldCheck aria-hidden className="size-4 shrink-0 text-success" />{" "}
          Se usa el avance de otra malla de esta universidad. Si esta malla se
          sincroniza, se guardará por el flujo normal; de lo contrario, queda
          solo en este dispositivo.
        </p>
        <label htmlFor="copy-source" className="block text-sm font-medium">
          Malla de origen
        </label>
        <select
          id="copy-source"
          value={selected}
          onChange={(event) => void selectSource(event.target.value)}
          className="min-h-11 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="">Elige una malla</option>
          {sources.map((source) => (
            <option key={source.curriculumId} value={source.curriculumId}>
              {source.label}
              {source.synced ? " · sincronizada" : " · este dispositivo"}
            </option>
          ))}
        </select>
        {sources.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No encontramos avance en otra malla de esta universidad.
          </p>
        )}
        {busy && (
          <SkeletonRegion
            label="Cargando la vista previa"
            className="gap-3 text-sm"
          >
            <Skeleton className="h-5 w-full" />
            <div className="space-y-2 pl-5">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-2/3" />
            </div>
            <Skeleton className="h-11 w-40" />
          </SkeletonRegion>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {preview && (
          <div className="space-y-3 text-sm">
            <p>
              <strong>{preview.courses.length} cursos</strong> se copiarán. Los
              cursos que ya tienen estado, período o electivo elegido aquí se
              conservan y se omiten.
            </p>
            <ul className="max-h-56 list-disc overflow-y-auto pl-5">
              {preview.courses.map((item) => (
                <li key={item.id}>
                  {item.name} ·{" "}
                  {STATUS_LABEL[item.status as keyof typeof STATUS_LABEL]}
                </li>
              ))}
            </ul>
            {preview.skipped.length > 0 && (
              <p className="text-muted-foreground">
                Se omiten {preview.skipped.length}:{" "}
                {preview.skipped.map((item) => item.name).join(", ")}.
              </p>
            )}
            <Button
              disabled={preview.courses.length === 0}
              onClick={() => {
                onCopy(preview.entries);
                setOpen(false);
              }}
            >
              Copiar {preview.courses.length} cursos
            </Button>
          </div>
        )}
      </Modal>
    </>
  );
}
