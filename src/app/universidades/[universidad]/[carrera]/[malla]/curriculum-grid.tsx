"use client";

import { Check, CheckCheck, CircleDot, LoaderCircle, X } from "lucide-react";
import Link from "next/link";
import {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  byTerm,
  type CurriculumEntry,
  type CurriculumView,
} from "@/lib/api/academic";
import {
  enrollmentLabel,
  makePeriod,
  type PlanEntries,
  type PlanStatus,
  STAGES,
  STATUS_LABEL,
  splitPeriod,
} from "@/lib/planner/plan";
import { cn } from "@/lib/utils";

/** Avance del estudiante sobre la malla (planificador). */
export interface GridPlan {
  entries: PlanEntries;
  /** Pendientes que ya se pueden llevar. */
  available: Set<string>;
  periods: string[];
  setStatus: (entryId: string, status: PlanStatus) => void;
  setPeriod: (entryId: string, period: string | null) => void;
  setEnrollment: (entryId: string, enrollment: number) => void;
  completeTerm: (term: number) => void;
}

type Role = "selected" | "requires" | "chain" | "unlocks";
type Box = { x: number; y: number; w: number; h: number };
type Edge = { from: string; to: string };

/**
 * Malla como grafo: una columna por ciclo y una flecha de cada prerrequisito al curso que
 * lo exige. Al elegir un curso se resaltan sus prerrequisitos directos, la cadena completa
 * que hay detrás y los cursos que desbloquea; el resto se atenúa.
 */
export function CurriculumGrid({
  curriculum,
  plan,
}: {
  curriculum: CurriculumView;
  plan?: GridPlan;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const byId = useMemo(
    () => new Map(curriculum.entries.map((e) => [e.id, e])),
    [curriculum.entries],
  );
  const edges = useMemo<Edge[]>(
    () =>
      curriculum.entries.flatMap((e) =>
        e.prerequisites.map((from) => ({ from, to: e.id })),
      ),
    [curriculum.entries],
  );
  const columns = byTerm(curriculum.entries, curriculum.terms);
  const selected = selectedId ? byId.get(selectedId) : undefined;

  const roles = useMemo(() => {
    const map = new Map<string, Role>();
    if (!selected) return map;
    const stack = [...selected.prerequisites];
    while (stack.length) {
      const id = stack.pop() as string;
      if (map.has(id)) continue;
      map.set(id, "chain");
      stack.push(...(byId.get(id)?.prerequisites ?? []));
    }
    for (const id of selected.prerequisites) map.set(id, "requires");
    for (const { from, to } of edges) {
      if (from === selected.id) map.set(to, "unlocks");
    }
    map.set(selected.id, "selected");
    return map;
  }, [selected, byId, edges]);

  const { containerRef, register, boxes, size } = useBoxes();

  return (
    <div className="flex flex-col gap-4">
      <Legend />
      <div className="-mx-4 overflow-x-auto px-4 pb-2">
        <div ref={containerRef} className="relative min-w-max">
          <svg
            aria-hidden="true"
            width={size.w}
            height={size.h}
            className="pointer-events-none absolute inset-0"
          >
            <defs>
              {(["base", "requires", "chain", "unlocks"] as const).map((k) => (
                <marker
                  key={k}
                  id={`flecha-${k}`}
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M0,0 L8,4 L0,8 z" className={EDGE_FILL[k]} />
                </marker>
              ))}
            </defs>
            {edges.map((edge) => {
              const a = boxes.get(edge.from);
              const b = boxes.get(edge.to);
              if (!a || !b) return null;
              const role = edgeRole(edge, selected, roles);
              return (
                <path
                  key={`${edge.from}-${edge.to}`}
                  d={curve(a, b)}
                  fill="none"
                  markerEnd={`url(#flecha-${role ?? "base"})`}
                  className={cn(
                    "transition-opacity motion-reduce:transition-none",
                    EDGE_STROKE[role ?? "base"],
                    role ? "stroke-2" : "stroke-[1.25]",
                    selected && !role && "opacity-10",
                  )}
                />
              );
            })}
          </svg>

          <div className="relative flex gap-14">
            {columns.map((entries, i) => (
              <section
                key={`ciclo-${i + 1}`}
                aria-label={`Ciclo ${i + 1}`}
                className="flex w-40 flex-col gap-3"
              >
                <div className="flex items-center justify-center gap-1">
                  <h2 className="text-center text-sm font-medium text-muted-foreground">
                    Ciclo {i + 1}
                  </h2>
                  {plan && entries.length > 0 && (
                    <button
                      type="button"
                      onClick={() => plan.completeTerm(i + 1)}
                      title={`Marcar todo el ciclo ${i + 1} como completado`}
                      aria-label={`Marcar todo el ciclo ${i + 1} como completado`}
                      disabled={entries.every(
                        (e) => plan.entries[e.id]?.status === "completed",
                      )}
                      className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30"
                    >
                      <CheckCheck aria-hidden className="size-4" />
                    </button>
                  )}
                </div>
                {entries.map((entry) => (
                  <CourseNode
                    key={entry.id}
                    ref={register(entry.id)}
                    entry={entry}
                    role={roles.get(entry.id) ?? null}
                    dimmed={!!selected && !roles.has(entry.id)}
                    progress={
                      plan
                        ? {
                            status: plan.entries[entry.id]?.status ?? "pending",
                            period: plan.entries[entry.id]?.period ?? null,
                            enrollment: plan.entries[entry.id]?.enrollment ?? 1,
                            available: plan.available.has(entry.id),
                          }
                        : undefined
                    }
                    onSelect={() =>
                      setSelectedId(entry.id === selectedId ? null : entry.id)
                    }
                  />
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
      {selected ? (
        <Details
          key={selected.id}
          entry={selected}
          byId={byId}
          curriculum={curriculum}
          plan={plan}
          onClose={() => setSelectedId(null)}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Toca un curso para ver qué necesitas antes y qué desbloquea
          {plan ? ", y para marcar tu avance." : "."}
        </p>
      )}
    </div>
  );
}

/** Posición de cada curso relativa al contenedor; se recalcula si cambia de tamaño. */
function useBoxes() {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLElement>());
  const [boxes, setBoxes] = useState(new Map<string, Box>());
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const measure = () => {
      const origin = container.getBoundingClientRect();
      const next = new Map<string, Box>();
      for (const [id, node] of nodes.current) {
        const r = node.getBoundingClientRect();
        next.set(id, {
          x: r.left - origin.left,
          y: r.top - origin.top,
          w: r.width,
          h: r.height,
        });
      }
      setBoxes(next);
      setSize({ w: container.scrollWidth, h: container.scrollHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  const register = (id: string) => (node: HTMLElement | null) => {
    if (node) nodes.current.set(id, node);
    else nodes.current.delete(id);
  };

  return { containerRef, register, boxes, size };
}

/** Curva del borde derecho del prerrequisito al borde izquierdo del curso. */
function curve(a: Box, b: Box): string {
  const x1 = a.x + a.w;
  const y1 = a.y + a.h / 2;
  const x2 = b.x - 2;
  const y2 = b.y + b.h / 2;
  const bend = Math.max(28, (x2 - x1) / 2);
  return `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`;
}

function edgeRole(
  { from, to }: Edge,
  selected: CurriculumEntry | undefined,
  roles: Map<string, Role>,
): Exclude<Role, "selected"> | null {
  if (!selected) return null;
  if (to === selected.id) return "requires";
  if (from === selected.id) return "unlocks";
  const target = roles.get(to);
  if ((target === "requires" || target === "chain") && roles.has(from)) {
    return "chain";
  }
  return null;
}

const EDGE_STROKE = {
  base: "stroke-muted-foreground/35",
  requires: "stroke-highlight",
  chain: "stroke-highlight/55",
  unlocks: "stroke-info",
} as const;

const EDGE_FILL = {
  base: "fill-muted-foreground/50",
  requires: "fill-highlight",
  chain: "fill-highlight/55",
  unlocks: "fill-info",
} as const;

const NODE_STYLE: Record<Role, string> = {
  selected: "border-primary bg-primary text-primary-foreground",
  requires: "border-highlight bg-highlight-soft",
  chain: "border-highlight/50 bg-highlight-soft/50",
  unlocks: "border-info bg-info/12",
};

/** El rol también se anuncia en texto: el color solo no basta para lectores de pantalla. */
const ROLE_LABEL: Record<Exclude<Role, "selected">, string> = {
  requires: "(prerrequisito directo del curso elegido)",
  chain: "(parte de la cadena de prerrequisitos)",
  unlocks: "(lo desbloquea el curso elegido)",
};

function CourseNode({
  ref,
  entry,
  role,
  dimmed,
  onSelect,
  progress,
}: {
  ref: (node: HTMLElement | null) => void;
  entry: CurriculumEntry;
  role: Role | null;
  dimmed: boolean;
  onSelect: () => void;
  progress?: {
    status: PlanStatus;
    period: string | null;
    enrollment: number;
    available: boolean;
  };
}) {
  const sub = role === "selected" ? "opacity-80" : "text-muted-foreground";
  const done = progress?.status === "completed";
  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      aria-pressed={role === "selected"}
      title={entry.name}
      className={cn(
        "flex min-h-18 flex-col justify-between gap-1 rounded-lg border bg-card p-2 text-left text-xs shadow-xs outline-none transition-[opacity,colors] hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/60 motion-reduce:transition-none",
        entry.isSlot && "border-dashed bg-muted",
        done && "border-success/60 bg-success/10",
        progress?.status === "in_progress" && "border-info/70",
        progress?.status === "failed" && "border-destructive/60",
        role && NODE_STYLE[role],
        dimmed && "opacity-35",
      )}
    >
      <span className={cn("flex justify-between gap-2 font-mono", sub)}>
        <span>{entry.code ?? (entry.isSlot ? "Electivo" : "")}</span>
        {entry.credits != null && <span>{entry.credits} cr</span>}
      </span>
      <span className="line-clamp-3 font-medium leading-snug">
        {entry.name}
      </span>
      {role && role !== "selected" ? (
        <span className="sr-only">{ROLE_LABEL[role]}</span>
      ) : null}
      {entry.minCredits ? (
        <span className={cn("text-[0.7rem]", sub)}>
          Requiere {entry.minCredits} cr aprobados
        </span>
      ) : null}
      {progress && (
        <NodeProgress {...progress} selected={role === "selected"} />
      )}
    </button>
  );
}

function Legend() {
  const items: [string, string][] = [
    ["bg-highlight", "Prerrequisito directo"],
    ["bg-highlight/55", "Cadena anterior"],
    ["bg-info", "Lo desbloquea"],
  ];
  return (
    <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground">
      <li className="flex items-center gap-1.5">
        <span className="h-0.5 w-5 bg-muted-foreground/50" />
        Prerrequisito
      </li>
      {items.map(([color, label]) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className={cn("h-1 w-5 rounded-full", color)} />
          {label}
        </li>
      ))}
    </ul>
  );
}

function Details({
  entry,
  byId,
  curriculum,
  plan,
  onClose,
}: {
  entry: CurriculumEntry;
  byId: Map<string, CurriculumEntry>;
  curriculum: CurriculumView;
  plan?: GridPlan;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const requires = entry.prerequisites
    .map((id) => byId.get(id))
    .filter((e): e is CurriculumEntry => !!e);
  const unlocks = curriculum.entries.filter((e) =>
    e.prerequisites.includes(entry.id),
  );

  return (
    <section
      aria-live="polite"
      aria-label={`Detalle de ${entry.name}`}
      className={cn(
        "flex flex-col gap-3 rounded-lg border bg-card p-4 text-sm",
        "animate-in fade-in duration-200 ease-out motion-reduce:animate-none md:slide-in-from-bottom-1",
        // En móvil el grafo es largo y el detalle quedaría fuera de la pantalla: va como hoja
        // inferior, por encima del contenido.
        "max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:max-h-[65dvh] max-md:overflow-y-auto max-md:rounded-b-none max-md:border-x-0 max-md:border-b-0 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:shadow-[0_-12px_32px_-12px_rgb(0_0_0/0.35)] max-md:slide-in-from-bottom-8 max-md:duration-300",
      )}
    >
      <span
        aria-hidden="true"
        className="mx-auto -mt-1 h-1 w-10 rounded-full bg-border md:hidden"
      />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">
          {entry.name}
          {entry.code && (
            <span className="font-mono text-sm font-normal text-muted-foreground">
              {" "}
              · {entry.code}
            </span>
          )}
        </h2>
        <span className="text-muted-foreground">
          Ciclo {entry.term}
          {entry.credits != null ? ` · ${entry.credits} créditos` : ""}
          {entry.kind === "elective" ? " · Electivo" : ""}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <h3 className="font-medium">Para llevarlo necesitas</h3>
          {requires.length === 0 && !entry.minCredits ? (
            <p className="text-muted-foreground">
              Sin prerrequisitos registrados.
            </p>
          ) : (
            <ul className="list-disc pl-5">
              {requires.map((r) => (
                <li key={r.id}>{r.name}</li>
              ))}
              {entry.minCredits ? (
                <li>{entry.minCredits} créditos aprobados</li>
              ) : null}
            </ul>
          )}
        </div>
        <div>
          <h3 className="font-medium">Desbloquea</h3>
          {unlocks.length === 0 ? (
            <p className="text-muted-foreground">Ningún curso de esta malla.</p>
          ) : (
            <ul className="list-disc pl-5">
              {unlocks.map((u) => (
                <li key={u.id}>{u.name}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {plan && <PlanControls key={entry.id} entry={entry} plan={plan} />}
      <div className="flex items-center justify-between gap-3">
        {entry.courseId ? (
          <Link
            href={`/cursos/${entry.courseId}`}
            className="underline underline-offset-4"
          >
            Ver la ficha del curso
          </Link>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onClose}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Cerrar
        </button>
      </div>
    </section>
  );
}

/** Estado del curso en el plan, dentro de su tarjeta (texto, no solo color). */
function NodeProgress({
  status,
  period,
  enrollment,
  available,
  selected,
}: {
  status: PlanStatus;
  period: string | null;
  enrollment: number;
  available: boolean;
  selected: boolean;
}) {
  const tone = (color: string) => (selected ? "text-inherit" : color);
  let badge: ReactNode = null;
  if (status === "completed") {
    badge = (
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-medium",
          tone("text-success"),
        )}
      >
        <Check aria-hidden className="size-3" strokeWidth={3} />
        Completado
      </span>
    );
  } else if (status === "in_progress") {
    badge = (
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-medium",
          tone("text-info"),
        )}
      >
        <LoaderCircle aria-hidden className="size-3" />
        En curso
      </span>
    );
  } else if (status === "failed") {
    badge = (
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-medium",
          tone("text-destructive"),
        )}
      >
        <X aria-hidden className="size-3" strokeWidth={3} />
        Desaprobado
      </span>
    );
  } else if (available) {
    badge = (
      <span
        className={cn(
          "inline-flex items-center gap-0.5",
          tone("text-muted-foreground"),
        )}
      >
        <CircleDot aria-hidden className="size-3" />
        Disponible
      </span>
    );
  }
  // Bica/trica: la matrícula actual (o la próxima, si se desaprobó).
  const repeat =
    status === "failed"
      ? enrollment + 1
      : status !== "pending" && enrollment > 1
        ? enrollment
        : null;
  if (!badge && !period && !repeat) return null;
  return (
    <span className="flex flex-wrap items-center justify-between gap-1 text-[0.7rem]">
      {badge ?? <span />}
      <span className="flex gap-1">
        {repeat && (
          <span
            title={
              status === "failed"
                ? `La próxima matrícula sería ${enrollmentLabel(repeat).toLowerCase()}`
                : undefined
            }
            className={cn(
              "rounded px-1 font-medium",
              selected
                ? "bg-white/15"
                : "bg-highlight-soft text-highlight-foreground",
            )}
          >
            {status === "failed" ? "Próx.: " : ""}
            {enrollmentLabel(repeat)}
          </span>
        )}
        {period && (
          <span
            className={cn(
              "rounded px-1 font-mono",
              selected ? "bg-white/15" : "bg-muted text-muted-foreground",
            )}
          >
            {period}
          </span>
        )}
      </span>
    </span>
  );
}

const STATUS_ORDER: PlanStatus[] = [
  "pending",
  "in_progress",
  "completed",
  "failed",
];
const STATUS_ACTIVE: Record<PlanStatus, string> = {
  pending: "bg-foreground text-background",
  in_progress: "bg-info text-white dark:text-background",
  completed: "bg-success text-white dark:text-background",
  failed: "bg-destructive text-white",
};

const fieldClass =
  "h-10 rounded-lg border border-input bg-transparent px-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30";

/**
 * Estado del curso, período (año y etapa: verano, ciclo 1, ciclo 2) y veces matriculado
 * (bica, trica).
 */
function PlanControls({
  entry,
  plan,
}: {
  entry: CurriculumEntry;
  plan: GridPlan;
}) {
  const id = useId();
  const current = plan.entries[entry.id];
  const status = current?.status ?? "pending";
  const enrollment = current?.enrollment ?? 1;
  const period = splitPeriod(current?.period ?? null);
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 12 }, (_, i) => thisYear + 2 - i);
  if (period && !years.includes(period.year)) years.push(period.year);

  const setYear = (value: string) => {
    if (!value) return plan.setPeriod(entry.id, null);
    plan.setPeriod(entry.id, makePeriod(Number(value), period?.stage ?? 1));
  };
  const setStage = (value: string) =>
    plan.setPeriod(
      entry.id,
      makePeriod(period?.year ?? thisYear, Number(value)),
    );

  return (
    <div className="flex flex-col gap-3 border-t pt-3">
      <h3 className="font-medium">Mi avance</h3>
      <fieldset>
        <legend className="sr-only">Estado del curso</legend>
        <div className="grid grid-cols-2 gap-0.5 rounded-lg border p-0.5 sm:inline-grid sm:grid-cols-4">
          {STATUS_ORDER.map((s) => (
            <label
              key={s}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md px-3 text-sm transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                status === s
                  ? STATUS_ACTIVE[s]
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <input
                type="radio"
                name={`estado-${id}`}
                value={s}
                checked={status === s}
                onChange={() => plan.setStatus(entry.id, s)}
                className="sr-only"
              />
              {STATUS_LABEL[s]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-end gap-3">
        <fieldset className="flex flex-col gap-1">
          <legend className="text-xs text-muted-foreground">
            {status === "pending" ? "Lo planeas llevar en" : "Lo llevaste en"}
          </legend>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor={`anio-${id}`}>
              Año
            </label>
            <select
              id={`anio-${id}`}
              value={period?.year ?? ""}
              onChange={(e) => setYear(e.target.value)}
              className={cn(fieldClass, "w-24")}
            >
              <option value="">Año</option>
              {years
                .sort((a, b) => b - a)
                .map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
            </select>
            <label className="sr-only" htmlFor={`etapa-${id}`}>
              Etapa
            </label>
            <select
              id={`etapa-${id}`}
              value={period?.stage ?? ""}
              disabled={!period}
              onChange={(e) => setStage(e.target.value)}
              className={cn(fieldClass, "w-32 disabled:opacity-50")}
            >
              {!period && <option value="">Etapa</option>}
              {STAGES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label} (-{st.value})
                </option>
              ))}
            </select>
          </div>
        </fieldset>

        {status !== "pending" && (
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`vez-${id}`}
              className="text-xs text-muted-foreground"
            >
              Veces matriculado
            </label>
            <select
              id={`vez-${id}`}
              value={enrollment}
              onChange={(e) =>
                plan.setEnrollment(entry.id, Number(e.target.value))
              }
              className={cn(fieldClass, "w-36")}
            >
              <option value={1}>1.ª vez</option>
              <option value={2}>2.ª vez (bica)</option>
              <option value={3}>3.ª vez (trica)</option>
              {enrollment > 3 && (
                <option value={enrollment}>{enrollment}.ª vez</option>
              )}
            </select>
          </div>
        )}
      </div>

      {status === "failed" && (
        <p className="text-xs text-muted-foreground">
          La próxima vez que lo lleves será tu{" "}
          {enrollment + 1 === 2
            ? "bica"
            : enrollment + 1 === 3
              ? "trica"
              : `${enrollment + 1}.ª matrícula`}
          . Cuando lo apruebes, márcalo como completado y elige{" "}
          {enrollment + 1 === 2 ? "«2.ª vez»" : "la vez correspondiente"}.
        </p>
      )}
      {(status === "completed" || status === "in_progress") &&
        entry.prerequisites.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Sus prerrequisitos se marcan como completados automáticamente.
          </p>
        )}
    </div>
  );
}
