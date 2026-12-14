"use client";

import {
  ChevronUp,
  CloudCheck,
  CloudOff,
  HardDrive,
  LoaderCircle,
  TriangleAlert,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { EnrollmentTip, hasEnrollmentTip } from "@/components/enrollment-tip";
import { NojaloTip } from "@/components/nojalo-tip";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import type { CurriculumView } from "@/lib/api/academic";
import {
  countStatus,
  differences,
  enrollmentLabel,
  type PlanEntries,
  periodLabel,
  planStats,
  STATUS_LABEL,
} from "@/lib/planner/plan";
import type { PlanMeta } from "@/lib/planner/storage";
import {
  type PlanConflict,
  type PlanState,
  usePlan,
} from "@/lib/planner/use-plan";
import { cn } from "@/lib/utils";
import { CopyProgress } from "./copy-progress";
import { CurriculumGrid } from "./curriculum-grid";
import { ImportHistory } from "./import-history";

/** Malla con el planificador personal encima: avance, sincronización y conflictos. */
export function CurriculumPlanner({
  curriculum,
  meta,
}: {
  curriculum: CurriculumView;
  meta: PlanMeta;
}) {
  const plan = usePlan(curriculum, meta);
  const stats = useMemo(
    () => planStats(curriculum, plan.entries),
    [curriculum, plan.entries],
  );

  return (
    <>
      <PlanBar
        plan={plan}
        stats={stats}
        curriculum={curriculum}
        // El formato del Excel es el del sistema académico de UTEC.
        importable={meta.path.startsWith("/universidades/utec/")}
      />
      <CurriculumGrid
        curriculum={curriculum}
        plan={
          plan.ready
            ? {
                entries: plan.entries,
                available: stats.available,
                blocked: stats.blocked,
                periods: stats.periods,
                setStatus: plan.setStatus,
                setPeriod: plan.setPeriod,
                setEnrollment: plan.setEnrollment,
                chooseCourse: plan.chooseCourse,
                completeTerm: plan.completeTerm,
              }
            : undefined
        }
      />
      {plan.ready && (
        <PlanOverview
          curriculum={curriculum}
          entries={plan.entries}
          stats={stats}
        />
      )}
      {plan.conflict && (
        <ConflictDialog
          conflict={plan.conflict}
          busy={plan.busy}
          onChoose={plan.resolve}
        />
      )}
      {/* Espacio para que la píldora móvil no tape lo último de la página. */}
      <div aria-hidden className="h-16 md:hidden" />
    </>
  );
}

type Stats = ReturnType<typeof planStats>;

function PlanBar({
  plan,
  stats,
  curriculum,
  importable,
}: {
  plan: PlanState;
  stats: Stats;
  curriculum: CurriculumView;
  importable: boolean;
}) {
  const [consent, setConsent] = useState(false);
  const [stopping, setStopping] = useState(false);
  // Móvil: el panel vive en una hoja inferior que se abre desde la píldora.
  const [sheet, setSheet] = useState(false);
  const sheetId = useId();
  const pct = stats.total
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;
  const empty =
    plan.ready && stats.completed + stats.inProgress + stats.failed === 0;

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const progressbar = (className: string, track = "bg-muted") => (
    <div
      role="progressbar"
      aria-label="Cursos completados"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={`${pct} %`}
      className={cn("overflow-hidden rounded-full", track, className)}
    >
      <div
        className="h-full rounded-full bg-success transition-[width] duration-500 ease-out motion-reduce:transition-none"
        style={{ width: `${pct}%` }}
      />
    </div>
  );

  return (
    <>
      {sheet && (
        <button
          type="button"
          aria-label="Cerrar Mi avance"
          onClick={() => setSheet(false)}
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
        />
      )}
      <section
        id={sheetId}
        aria-labelledby="mi-avance"
        className={cn(
          // Escritorio: una sola fila.
          "rounded-xl border bg-card md:flex md:flex-wrap md:items-center md:gap-x-5 md:gap-y-2 md:px-4 md:py-3",
          sheet
            ? "max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-50 max-md:flex max-md:max-h-[80dvh] max-md:flex-col max-md:gap-4 max-md:overflow-y-auto max-md:rounded-b-none max-md:border-x-0 max-md:border-b-0 max-md:p-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:shadow-[0_-12px_32px_-12px_rgb(0_0_0/0.35)] max-md:animate-in max-md:slide-in-from-bottom-8 max-md:duration-300 motion-reduce:animate-none"
            : "max-md:hidden",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="mi-avance" className="font-heading font-medium">
            Mi avance
          </h2>
          <button
            type="button"
            onClick={() => setSheet(false)}
            aria-label="Cerrar Mi avance"
            className="tap rounded-md p-1 text-muted-foreground hover:bg-muted md:hidden"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        {plan.ready ? (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">
              {stats.completed} de {stats.total}
            </span>{" "}
            cursos
            {stats.inProgress > 0 && ` · ${stats.inProgress} en curso`}
            {stats.failed > 0 &&
              ` · ${stats.failed} ${stats.failed === 1 ? "desaprobado" : "desaprobados"}`}
            {stats.totalCredits > 0 &&
              ` · ${stats.creditsDone} de ${stats.totalCredits} créditos`}
          </p>
        ) : (
          <SkeletonRegion
            label="Cargando tu avance"
            className="h-5 justify-center"
          >
            <Skeleton className="h-4 w-64 max-w-full" />
          </SkeletonRegion>
        )}
        {progressbar("h-2 md:min-w-32 md:flex-1")}
        {plan.ready && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {importable && (
              <ImportHistory
                curriculum={curriculum}
                onImport={(entries) => {
                  plan.importEntries(entries);
                  setSheet(false);
                }}
              />
            )}
            <CopyProgress
              curriculum={curriculum}
              currentEntries={plan.entries}
              onCopy={(entries) => {
                plan.copyEntries(entries);
                setSheet(false);
              }}
            />
            <SyncControls
              plan={plan}
              onEnable={() => setConsent(true)}
              onDisable={() => setStopping(true)}
            />
          </div>
        )}
      </section>

      {/* Avisos fuera del panel: en móvil flotan sobre la píldora y no se pierden. */}
      {(plan.undo || plan.notice) && (
        <div className="flex flex-col gap-2 max-md:fixed max-md:inset-x-3 max-md:bottom-21 max-md:z-30 max-md:[&>output]:shadow-lg">
          {plan.undo && (
            <output className="flex flex-wrap items-center justify-between gap-2 rounded-md border-l-2 border-success bg-card px-3 py-2 text-sm md:bg-success/10">
              <span className="min-w-0 text-pretty">{plan.undo}</span>
              <span className="flex shrink-0 items-center gap-1">
                <Button variant="outline" size="sm" onClick={plan.undoLast}>
                  Deshacer
                </Button>
                <button
                  type="button"
                  onClick={plan.dismissUndo}
                  aria-label="Cerrar aviso"
                  className="tap rounded p-2 hover:bg-black/5"
                >
                  <X aria-hidden className="size-4" />
                </button>
              </span>
            </output>
          )}
          {plan.notice && (
            <output className="flex items-start justify-between gap-2 rounded-md border-l-2 border-highlight bg-highlight-soft px-3 py-2 text-sm">
              {plan.notice}
              <button
                type="button"
                onClick={plan.dismissNotice}
                aria-label="Cerrar aviso"
                className="tap -m-1 shrink-0 rounded p-1 hover:bg-black/5"
              >
                <X aria-hidden className="size-4" />
              </button>
            </output>
          )}
        </div>
      )}

      {/* Píldora móvil: el avance siempre a mano sin tapar el grafo. */}
      {plan.ready && !sheet && (
        <div className="fixed inset-x-3 bottom-3 z-30 flex items-center gap-2 rounded-2xl bg-primary p-1.5 pl-4 text-sm text-primary-foreground shadow-lg shadow-foreground/25 md:hidden">
          {empty && importable ? (
            <>
              <button
                type="button"
                onClick={() => setSheet(true)}
                aria-expanded={false}
                aria-controls={sheetId}
                className="min-h-11 flex-1 text-left"
              >
                Marca tu avance
              </button>
              <ImportHistory
                curriculum={curriculum}
                onImport={plan.importEntries}
                label="Importar historial"
                className="border-0 bg-background text-foreground"
              />
            </>
          ) : (
            <button
              type="button"
              onClick={() => setSheet(true)}
              aria-expanded={false}
              aria-controls={sheetId}
              className="flex min-h-11 flex-1 items-center gap-3 pr-2 text-left"
            >
              <span className="flex-1">
                Mi avance ·{" "}
                <span className="font-semibold tabular-nums">
                  {stats.completed} de {stats.total}
                </span>
              </span>
              {progressbar("h-1.5 w-16", "bg-primary-foreground/25")}
              <ChevronUp aria-hidden className="size-5" />
            </button>
          )}
        </div>
      )}

      <Modal
        open={consent}
        onClose={() => setConsent(false)}
        title="Sincronizar tu avance con tu cuenta"
        description="Así lo ves igual en tu celular, tu laptop o cualquier dispositivo donde inicies sesión."
      >
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-pretty">
          <li>
            Guardaremos en tu cuenta qué cursos de esta malla marcaste como
            completados o en curso y los períodos que les asignaste. Nada más.
          </li>
          <li>No es público ni se muestra a otras personas.</li>
          <li>
            Puedes dejar de sincronizar cuando quieras: se borra de tu cuenta y
            queda solo en este dispositivo.
          </li>
          <li>
            Es una guía personal; no reemplaza tu registro académico oficial.
          </li>
        </ul>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            onClick={() => setConsent(false)}
            className="min-h-11"
          >
            Ahora no
          </Button>
          <Button
            disabled={plan.busy}
            onClick={async () => {
              await plan.enableSync();
              setConsent(false);
            }}
            className="min-h-11"
          >
            {plan.busy ? "Activando…" : "Sincronizar"}
          </Button>
        </div>
      </Modal>

      <Modal
        open={stopping}
        onClose={() => setStopping(false)}
        title="¿Dejar de sincronizar?"
        description="Tu avance se borrará de tu cuenta y quedará solo en este dispositivo. En tus otros dispositivos dejará de actualizarse."
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            onClick={() => setStopping(false)}
            className="min-h-11"
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            disabled={plan.busy}
            onClick={async () => {
              await plan.disableSync();
              setStopping(false);
            }}
            className="min-h-11"
          >
            {plan.busy ? "Borrando…" : "Dejar de sincronizar"}
          </Button>
        </div>
      </Modal>
    </>
  );
}

const SYNC_TEXT = {
  idle: "Sincronizado con tu cuenta",
  saved: "Sincronizado con tu cuenta",
  saving: "Guardando…",
  offline: "Sin conexión: se sincronizará al volver",
  error: "No se pudo sincronizar",
} as const;

function SyncControls({
  plan,
  onEnable,
  onDisable,
}: {
  plan: PlanState;
  onEnable: () => void;
  onDisable: () => void;
}) {
  if (plan.mode === "synced") {
    const Icon =
      plan.sync === "saving"
        ? LoaderCircle
        : plan.sync === "offline"
          ? CloudOff
          : plan.sync === "error"
            ? TriangleAlert
            : CloudCheck;
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <output
          className={cn(
            "inline-flex items-center gap-1.5",
            plan.sync === "error"
              ? "text-destructive"
              : "text-muted-foreground",
          )}
        >
          <Icon
            aria-hidden
            className={cn(
              "size-4",
              plan.sync === "saving" &&
                "animate-spin motion-reduce:animate-none",
              (plan.sync === "saved" || plan.sync === "idle") && "text-success",
            )}
          />
          {SYNC_TEXT[plan.sync]}
        </output>
        <button
          type="button"
          onClick={onDisable}
          className="inline-flex min-h-11 items-center text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Dejar de sincronizar
        </button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        <HardDrive aria-hidden className="size-4" />
        Guardado solo en este dispositivo
      </span>
      {plan.signedIn ? (
        <Button
          variant="outline"
          onClick={onEnable}
          disabled={plan.busy}
          className="min-h-11"
        >
          Sincronizar con mi cuenta
        </Button>
      ) : (
        <Link
          href="/ingresar"
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          Inicia sesión para sincronizarlo
        </Link>
      )}
    </div>
  );
}

/** «Puedes llevar ahora» y cursos agrupados por período. */
function PlanOverview({
  curriculum,
  entries,
  stats,
}: {
  curriculum: CurriculumView;
  entries: PlanEntries;
  stats: Stats;
}) {
  const available = curriculum.entries
    .filter((e) => stats.available.has(e.id))
    .sort((a, b) => a.term - b.term || a.position - b.position);
  // Lo más reciente primero: el período actual es el que más se consulta.
  const byPeriod = [...stats.periods].reverse().map((period) => ({
    period,
    courses: curriculum.entries.filter((e) => entries[e.id]?.period === period),
  }));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {curriculum.concentrations.length > 0 && (
        <section
          aria-labelledby="concentraciones"
          className="flex flex-col gap-2 md:col-span-2"
        >
          <h2 id="concentraciones" className="font-semibold">
            Concentraciones
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {curriculum.concentrations.map((concentration) => {
              const done = concentration.courses.reduce((sum, course) => {
                const required = curriculum.entries.find(
                  (e) =>
                    e.courseId === course.courseId &&
                    entries[e.id]?.status === "completed",
                );
                const elective = curriculum.entries.find(
                  (e) =>
                    entries[e.id]?.chosenCourseId === course.courseId &&
                    entries[e.id]?.status === "completed",
                );
                const option = curriculum.electiveGroups
                  .flatMap((g) => g.options)
                  .find((o) => o.courseId === course.courseId);
                return (
                  sum +
                  (required
                    ? (required.credits ?? 0)
                    : elective
                      ? (option?.credits ?? elective.credits ?? 0)
                      : 0)
                );
              }, 0);
              return (
                <div
                  key={concentration.id}
                  className="rounded-lg border bg-card p-3 text-sm"
                >
                  <h3 className="font-medium">{concentration.name}</h3>
                  {concentration.description && (
                    <p className="text-muted-foreground">
                      {concentration.description}
                    </p>
                  )}
                  <p className="mt-1 text-success">
                    {done} de {concentration.requiredCredits} créditos
                    completados
                  </p>
                  <ul className="mt-2 list-disc pl-5 text-muted-foreground">
                    {concentration.courses.map((course) => (
                      <li key={course.courseId}>{course.name}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}
      <section aria-labelledby="disponibles" className="flex flex-col gap-2">
        <h2 id="disponibles" className="font-semibold">
          Puedes llevar ahora
        </h2>
        <p className="text-sm text-muted-foreground">
          Pendientes con todos sus prerrequisitos completados.
        </p>
        {available.length > 0 &&
          hasEnrollmentTip(curriculum.university.slug) && (
            <EnrollmentTip hint="Con estos cursos, elige secciones y arma tu horario en UTEC Horarios." />
          )}
        {available.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            {stats.completed === stats.total
              ? "Completaste todos los cursos de la malla."
              : "Ninguno por ahora: completa los cursos en curso para desbloquear más."}
          </p>
        ) : (
          <ul className="flex flex-col divide-y rounded-lg border bg-card text-sm">
            {available.map((e) => (
              <li
                key={e.id}
                className="flex items-baseline justify-between gap-3 px-3 py-2"
              >
                <span className="min-w-0">
                  {e.name}
                  {e.code && (
                    <span className="font-mono text-xs text-muted-foreground">
                      {" "}
                      · {e.code}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {entries[e.id]?.status === "failed" && (
                    <span className="mr-1 rounded bg-highlight-soft px-1 font-medium text-highlight-foreground">
                      {enrollmentLabel((entries[e.id]?.enrollment ?? 1) + 1)}
                    </span>
                  )}
                  Ciclo {e.term}
                  {e.credits != null && ` · ${e.credits} cr`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="por-periodo" className="flex flex-col gap-2">
        <h2 id="por-periodo" className="font-semibold">
          Por período
        </h2>
        <p className="text-sm text-muted-foreground">
          Elige año y etapa (verano, ciclo 1 o ciclo 2) desde el detalle de cada
          curso.
        </p>
        {stats.inProgress > 0 && (
          <NojaloTip
            hint={`Tienes ${stats.inProgress === 1 ? "1 curso" : `${stats.inProgress} cursos`} en curso: registra tus notas en Nojalo y mira cuánto te falta en el final.`}
          />
        )}
        {byPeriod.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Aún no organizas cursos por período.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {byPeriod.map(({ period, courses }) => {
              const credits = courses.reduce((n, c) => n + (c.credits ?? 0), 0);
              return (
                <li key={period} className="rounded-lg border bg-card text-sm">
                  <h3 className="flex items-baseline justify-between gap-2 border-b px-3 py-2 font-medium">
                    {periodLabel(period)}
                    <span className="text-xs font-normal text-muted-foreground">
                      {courses.length}{" "}
                      {courses.length === 1 ? "curso" : "cursos"}
                      {credits > 0 && ` · ${credits} cr`}
                    </span>
                  </h3>
                  <ul className="flex flex-col px-3 py-1.5">
                    {courses.map((c) => (
                      <li
                        key={c.id}
                        className="flex items-baseline justify-between gap-3 py-0.5"
                      >
                        <span className="min-w-0">{c.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {entries[c.id]?.status === "pending"
                            ? "Planificado"
                            : STATUS_LABEL[entries[c.id]?.status ?? "pending"]}
                          {(entries[c.id]?.enrollment ?? 1) > 1 &&
                            ` · ${enrollmentLabel(entries[c.id]?.enrollment ?? 1).toLowerCase()}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

/**
 * Este dispositivo y la cuenta tienen versiones distintas del plan: no se mezclan, el
 * estudiante elige cuál conservar. No se puede cerrar sin elegir.
 */
function ConflictDialog({
  conflict,
  busy,
  onChoose,
}: {
  conflict: PlanConflict;
  busy: boolean;
  onChoose: (choice: "device" | "account") => void;
}) {
  const [choice, setChoice] = useState<"device" | "account" | null>(null);
  const diff = differences(conflict.device.entries, conflict.account.entries);
  const options = [
    {
      id: "device" as const,
      title: "Este dispositivo",
      icon: HardDrive,
      version: conflict.device,
    },
    {
      id: "account" as const,
      title: "Mi cuenta",
      icon: CloudCheck,
      version: conflict.account,
    },
  ];

  return (
    <Modal
      open
      onClose={() => {}}
      dismissible={false}
      title="Tienes dos versiones de tu avance"
      description={
        <>
          En este dispositivo y en tu cuenta hay avances distintos de esta malla
          (difieren en {diff} {diff === 1 ? "curso" : "cursos"}). Elige cuál
          conservar;{" "}
          <strong className="text-foreground">la otra se descartará</strong>.
        </>
      }
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Versión que quieres conservar</legend>
        {options.map(({ id, title, icon: Icon, version }) => {
          const counts = countStatus(version.entries);
          return (
            <label
              key={id}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                choice === id
                  ? "border-foreground bg-muted"
                  : "hover:bg-muted/60",
              )}
            >
              <input
                type="radio"
                name="version"
                value={id}
                checked={choice === id}
                onChange={() => setChoice(id)}
                className="mt-1 size-4 accent-foreground"
              />
              <span className="flex flex-col gap-0.5 text-sm">
                <span className="flex items-center gap-1.5 font-medium">
                  <Icon aria-hidden className="size-4" />
                  {title}
                </span>
                <span>
                  {plural(counts.completed, "completado", "completados")} ·{" "}
                  {counts.inProgress} en curso
                </span>
                {version.updatedAt && (
                  <span className="text-xs text-muted-foreground">
                    Último cambio {relativeTime(version.updatedAt)}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </fieldset>
      <Button
        disabled={!choice || busy}
        onClick={() => choice && onChoose(choice)}
        className="min-h-11"
      >
        {busy ? "Guardando…" : "Conservar esta versión"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Desde ese momento tu avance queda sincronizado con tu cuenta.
      </p>
    </Modal>
  );
}

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

function relativeTime(iso: string): string {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["second", 60],
    ["minute", 60],
    ["hour", 24],
    ["day", 30],
    ["month", 12],
  ];
  let value = seconds;
  for (const [unit, size] of steps) {
    if (Math.abs(value) < size) return rtf.format(Math.round(value), unit);
    value /= size;
  }
  return rtf.format(Math.round(value), "year");
}

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;
