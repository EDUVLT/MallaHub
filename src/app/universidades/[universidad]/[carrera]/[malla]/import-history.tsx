"use client";

import { FileSpreadsheet, ShieldCheck, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { CurriculumView } from "@/lib/api/academic";
import {
  HistoryFormatError,
  type ImportPreview,
  PASS_GRADE,
  previewImport,
  readUtecHistory,
} from "@/lib/planner/import-utec";
import type { PlanEntries } from "@/lib/planner/plan";
import { enrollmentLabel } from "@/lib/planner/plan";
import { cn } from "@/lib/utils";

/**
 * Importar el historial académico que UTEC exporta en Excel. Se lee en el navegador: el
 * archivo nunca se sube. Antes de aplicar se muestra qué se reconoció.
 */
export function ImportHistory({
  curriculum,
  onImport,
  label = "Importar historial UTEC",
  className,
}: {
  curriculum: CurriculumView;
  onImport: (entries: PlanEntries) => void;
  /** Texto del botón (en la píldora móvil es más corto). */
  label?: string;
  className?: string;
}) {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<ImportPreview | null>(null);

  const close = () => {
    setOpen(false);
    setPreview(null);
    setError("");
  };

  async function onFile(file: File | undefined) {
    if (!file) return;
    setReading(true);
    setError("");
    setPreview(null);
    try {
      const rows = await readUtecHistory(file);
      setPreview(previewImport(curriculum, rows));
    } catch (e) {
      setError(
        e instanceof HistoryFormatError
          ? e.message
          : "No pudimos leer el archivo. ¿Es el Excel del historial académico?",
      );
    } finally {
      setReading(false);
    }
  }

  const total = preview ? Object.keys(preview.entries).length : 0;

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className={cn("min-h-11", className)}
      >
        <FileSpreadsheet aria-hidden />
        {label}
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Importar tu historial académico de UTEC"
        className="w-[min(36rem,calc(100vw-2rem))]"
        description={
          <>
            En el <strong className="text-foreground">Sistema académico</strong>{" "}
            entra a{" "}
            <strong className="text-foreground">Mi avance académico</strong> →
            pestaña{" "}
            <strong className="text-foreground">Historial académico</strong> y
            descarga el Excel con su ícono. Luego súbelo aquí.
          </>
        }
      >
        <p className="flex items-start gap-2 rounded-md bg-muted px-3 py-2 text-xs">
          <ShieldCheck
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-success"
          />
          El archivo se lee en tu navegador y no se sube a MallaHub. Solo
          guardamos qué cursos aprobaste, llevas o desaprobaste, el período y
          las veces matriculado (no tus notas), y solo en este dispositivo salvo
          que sincronices.
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-sm font-medium">
            Archivo del historial (.xlsx)
          </label>
          <input
            id={inputId}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={(e) => onFile(e.target.files?.[0])}
            className="text-sm file:mr-3 file:min-h-10 file:rounded-lg file:border file:border-input file:bg-transparent file:px-3 file:text-sm file:font-medium hover:file:bg-muted"
          />
        </div>

        {reading && (
          <p className="text-sm text-muted-foreground">Leyendo el archivo…</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        {preview && (
          <div className="flex flex-col gap-3 text-sm">
            {preview.otherCurriculum && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-md border-l-2 border-destructive bg-destructive/5 px-3 py-2"
              >
                <TriangleAlert
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                />
                Pocos cursos coinciden con esta malla
                {preview.curriculumCode
                  ? ` (tu historial es de ${preview.curriculumCode})`
                  : ""}
                . Revisa que estés en la malla de tu carrera antes de importar.
              </p>
            )}
            <dl className="grid grid-cols-3 gap-2 text-center">
              {(
                [
                  ["Aprobados", preview.counts.completed, "text-success"],
                  ["En curso", preview.counts.in_progress, "text-info"],
                  ["Desaprobados", preview.counts.failed, "text-destructive"],
                ] as const
              ).map(([label, n, color]) => (
                <div key={label} className="rounded-lg border p-2">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className={`font-semibold text-lg tabular-nums ${color}`}>
                    {n}
                  </dd>
                </div>
              ))}
            </dl>
            {preview.repeated.length > 0 && (
              <p>
                <span className="font-medium">Llevados más de una vez: </span>
                {preview.repeated
                  .map(
                    (r) =>
                      `${r.name} (${enrollmentLabel(r.enrollment).toLowerCase()})`,
                  )
                  .join(", ")}
                .
              </p>
            )}
            {preview.electives.length > 0 && (
              <details>
                <summary className="cursor-pointer font-medium">
                  {preview.electives.length}{" "}
                  {preview.electives.length === 1
                    ? "curso ubicado"
                    : "cursos ubicados"}{" "}
                  en espacios de electivo
                </summary>
                <ul className="mt-1 list-disc pl-5 text-muted-foreground">
                  {preview.electives.map((e) => (
                    <li key={e.code}>
                      {e.name} → {e.slot}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {preview.unmatched.length > 0 && (
              <details>
                <summary className="cursor-pointer font-medium">
                  {preview.unmatched.length} no están en esta malla (no se
                  importan)
                </summary>
                <ul className="mt-1 list-disc pl-5 text-muted-foreground">
                  {preview.unmatched.map((e) => (
                    <li key={e.code}>
                      {e.code} · {e.name}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {preview.unknownGrades.length > 0 && (
              <p className="text-muted-foreground">
                {preview.unknownGrades.length} con nota no numérica (
                {preview.unknownGrades
                  .map((g) => `${g.name}: ${g.grade}`)
                  .join(", ")}
                ) se tomaron como no aprobados.
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Se considera aprobado con nota {PASS_GRADE} o más. Los cursos del
              historial reemplazan lo que tengas marcado en ellos; el resto de
              tu plan se mantiene. Podrás deshacerlo.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={close} className="min-h-11">
                Cancelar
              </Button>
              <Button
                disabled={total === 0}
                onClick={() => {
                  onImport(preview.entries);
                  close();
                }}
                className="min-h-11"
              >
                Importar {total} {total === 1 ? "curso" : "cursos"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
