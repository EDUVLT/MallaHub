"use client";

import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCheck,
  CircleDot,
  Clock,
  LoaderCircle,
  Lock,
  X,
} from "lucide-react";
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
import { ProposeOption } from "@/components/electives/propose-option";
import { buttonVariants } from "@/components/ui/button";
import {
  byTerm,
  type CurriculumEntry,
  type CurriculumView,
} from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import {
  type Blocked,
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
  /** Pendientes que aún no (próximo ciclo o bloqueados, con lo que falta). */
  blocked: Map<string, Blocked>;
  periods: string[];
  setStatus: (entryId: string, status: PlanStatus) => void;
  setPeriod: (entryId: string, period: string | null) => void;
  setEnrollment: (entryId: string, enrollment: number) => void;
  chooseCourse: (entryId: string, courseId: string | null) => void;
  completeTerm: (term: number) => void;
}

/**
 * Papel de un curso respecto del elegido: lo que requiere (directo y la cadena de antes) y lo
 * que desbloquea (directo y la cadena de después).
 */
type Role = "selected" | "requires" | "chain" | "unlocks" | "after";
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
  const [chosenNames, setChosenNames] = useState<Record<string, string>>({});
  const chosenIds = [
    ...new Set(
      Object.values(plan?.entries ?? {})
        .map((e) => e.chosenCourseId)
        .filter((id): id is string => !!id),
    ),
  ]
    .sort()
    .join(",");
  useEffect(() => {
    for (const id of chosenIds.split(",").filter(Boolean)) {
      if (chosenNames[id]) continue;
      void api
        .GET("/api/academic/courses/{id}", { params: { path: { id } } })
        .then(({ data }) => {
          if (data)
            setChosenNames((previous) => ({ ...previous, [id]: data.name }));
        });
    }
  }, [chosenIds, chosenNames]);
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
  /** Cursos que exigen a cada uno (lo que desbloquea). */
  const unlocksOf = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const { from, to } of edges) {
      map.set(from, [...(map.get(from) ?? []), to]);
    }
    return map;
  }, [edges]);
  const columns = byTerm(curriculum.entries, curriculum.terms);
  const selected = selectedId ? byId.get(selectedId) : undefined;

  const roles = useMemo(() => {
    const map = new Map<string, Role>();
    if (!selected) return map;
    const walk = (
      start: string[],
      next: (id: string) => string[],
      role: Role,
    ) => {
      const stack = [...start];
      while (stack.length) {
        const id = stack.pop() as string;
        if (map.has(id)) continue;
        map.set(id, role);
        stack.push(...next(id));
      }
    };
    walk(
      selected.prerequisites,
      (id) => byId.get(id)?.prerequisites ?? [],
      "chain",
    );
    walk(
      unlocksOf.get(selected.id) ?? [],
      (id) => unlocksOf.get(id) ?? [],
      "after",
    );
    for (const id of selected.prerequisites) map.set(id, "requires");
    for (const id of unlocksOf.get(selected.id) ?? []) map.set(id, "unlocks");
    map.set(selected.id, "selected");
    return map;
  }, [selected, byId, unlocksOf]);

  const label = (id: string) => {
    const e = byId.get(id);
    return e?.code ?? e?.name ?? "";
  };

  const { containerRef, register, boxes, size } = useBoxes();
  const { scrollerRef, hidden, goToTerm } = useHiddenTerms(containerRef);

  const hint = !plan
    ? "Toca un curso para ver qué necesitas antes y qué desbloquea."
    : Object.keys(plan.entries).length === 0
      ? "Toca un curso para ver su cadena y marcar tu avance."
      : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <nav
          aria-label="Ir a ciclo"
          className="flex items-center gap-1.5 overflow-x-auto text-sm max-md:-mx-4 max-md:px-4"
        >
          <span className="shrink-0 text-muted-foreground">Ir a ciclo</span>
          {columns.map((entries, i) => {
            const term = i + 1;
            const complete =
              !!plan &&
              entries.length > 0 &&
              entries.every((e) => plan.entries[e.id]?.status === "completed");
            return (
              <a
                key={term}
                href={`#ciclo-${term}`}
                onClick={(e) => {
                  e.preventDefault();
                  goToTerm(term);
                }}
                aria-label={`Ciclo ${term}${complete ? ", completo" : ""}`}
                className="tap inline-flex h-8 min-w-8 shrink-0 pointer-coarse:min-w-11 items-center justify-center gap-0.5 rounded-full border bg-card px-2 tabular-nums transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {term}
                {complete && (
                  <CheckCheck aria-hidden className="size-3.5 text-success" />
                )}
              </a>
            );
          })}
        </nav>
        <div className="flex flex-col gap-1 md:items-end">
          {/* En móvil la hoja de detalle explica las relaciones en texto: la leyenda sobra. */}
          <div className="max-md:hidden">
            <Legend />
          </div>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      </div>
      <div className="relative">
        <div
          ref={scrollerRef}
          className="-mx-4 overflow-x-auto px-4 pb-2 max-md:snap-x max-md:snap-proximity"
        >
          <div ref={containerRef} className="relative min-w-max">
            <svg
              aria-hidden="true"
              width={size.w}
              height={size.h}
              className="pointer-events-none absolute inset-0"
            >
              <defs>
                {(
                  ["base", "requires", "chain", "unlocks", "after"] as const
                ).map((k) => (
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
                      role === "requires" || role === "unlocks"
                        ? "stroke-[2.5]"
                        : role
                          ? "stroke-2"
                          : "stroke-[1.25]",
                      selected && !role && "opacity-15",
                    )}
                  />
                );
              })}
            </svg>

            <div className="relative flex gap-14">
              {columns.map((entries, i) => (
                <section
                  key={`ciclo-${i + 1}`}
                  id={`ciclo-${i + 1}`}
                  aria-labelledby={`ciclo-${i + 1}-titulo`}
                  className="flex w-40 scroll-ml-4 snap-start flex-col gap-3"
                >
                  <div className="flex items-center justify-center gap-1">
                    <h2
                      id={`ciclo-${i + 1}-titulo`}
                      className="text-center text-sm font-medium text-muted-foreground"
                    >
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
                        className="tap inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30"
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
                      chosenName={
                        curriculum.electiveGroups
                          .flatMap((g) => g.options)
                          .find(
                            (o) =>
                              o.courseId ===
                              plan?.entries[entry.id]?.chosenCourseId,
                          )?.name ??
                        chosenNames[
                          plan?.entries[entry.id]?.chosenCourseId ?? ""
                        ]
                      }
                      groupName={
                        curriculum.electiveGroups.find(
                          (g) => g.id === entry.electiveGroupId,
                        )?.name
                      }
                      role={roles.get(entry.id) ?? null}
                      dimmed={!!selected && !roles.has(entry.id)}
                      unlocks={unlocksOf.get(entry.id)?.length ?? 0}
                      progress={
                        plan ? progressOf(plan, entry.id, label) : undefined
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
        {/* Hay más ciclos a la derecha: fundido y, en escritorio, un botón para llegar. */}
        {hidden && (
          <div className="pointer-events-none absolute inset-y-0 -right-4 flex w-16 items-start justify-end pr-4 bg-linear-to-l from-background to-transparent md:w-44">
            <button
              type="button"
              onClick={() => goToTerm(hidden.from)}
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className:
                  "pointer-events-auto bg-card! shadow-sm hover:bg-muted! max-md:hidden",
              })}
            >
              {hidden.from === hidden.to
                ? `Ciclo ${hidden.from}`
                : `Ciclos ${hidden.from}–${hidden.to}`}
              <ArrowRight aria-hidden />
            </button>
          </div>
        )}
      </div>
      {selected && (
        <Details
          key={selected.id}
          entry={selected}
          byId={byId}
          curriculum={curriculum}
          plan={plan}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

/**
 * Ciclos que no caben a la derecha del área visible del grafo, y cómo llevar uno a la vista
 * (solo en horizontal: la página no salta).
 */
function useHiddenTerms(containerRef: React.RefObject<HTMLDivElement | null>) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState<{ from: number; to: number } | null>(
    null,
  );

  useEffect(() => {
    const scroller = scrollerRef.current;
    const container = containerRef.current;
    if (!scroller || !container) return;
    const update = () => {
      const sections = [
        ...container.querySelectorAll<HTMLElement>("section[id^='ciclo-']"),
      ];
      const edge = scroller.scrollLeft + scroller.clientWidth;
      const first = sections.findIndex(
        (s) => s.offsetLeft + s.offsetWidth / 2 > edge,
      );
      setHidden(first < 0 ? null : { from: first + 1, to: sections.length });
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [containerRef]);

  const goToTerm = (term: number) => {
    const section = containerRef.current?.querySelector<HTMLElement>(
      `#ciclo-${term}`,
    );
    if (!section || !scrollerRef.current) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    scrollerRef.current.scrollTo({
      left: section.offsetLeft,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return { scrollerRef, hidden, goToTerm };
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
  const source = roles.get(from);
  const target = roles.get(to);
  if ((target === "requires" || target === "chain") && source) return "chain";
  if ((source === "unlocks" || source === "after") && target === "after") {
    return "after";
  }
  return null;
}

/*
 * Un color, un significado (ver DESIGN.md): ámbar = lo que el curso elegido requiere,
 * Tinta = lo que desbloquea. El azul queda solo para el estado «En curso».
 */
const EDGE_STROKE = {
  // Sin selección las flechas son contexto: las tarjetas mandan.
  base: "stroke-foreground/20",
  requires: "stroke-highlight",
  chain: "stroke-highlight/55",
  unlocks: "stroke-foreground",
  after: "stroke-foreground/55",
} as const;

const EDGE_FILL = {
  base: "fill-foreground/30",
  requires: "fill-highlight",
  chain: "fill-highlight/55",
  unlocks: "fill-foreground",
  after: "fill-foreground/55",
} as const;

const NODE_STYLE: Record<Role, string> = {
  selected:
    "border-primary bg-primary text-primary-foreground shadow-md shadow-foreground/20",
  requires: "border-highlight ring-2 ring-highlight-soft",
  chain: "border-highlight/50",
  unlocks: "border-foreground border-[1.5px]",
  after: "border-foreground/45",
};

/** El rol también se anuncia en texto: el color solo no basta para lectores de pantalla. */
const ROLE_LABEL: Record<Exclude<Role, "selected">, string> = {
  requires: "Prerrequisito directo del curso elegido.",
  chain: "Parte de la cadena de prerrequisitos del curso elegido.",
  unlocks: "Lo desbloquea el curso elegido.",
  after: "Se desbloquea más adelante gracias al curso elegido.",
};

type Progress = {
  status: PlanStatus;
  period: string | null;
  enrollment: number;
  available: boolean;
  /** Próximo ciclo o bloqueado, con los códigos de lo que falta. */
  blocked?: Blocked & { missingLabels: string[] };
};

function progressOf(
  plan: GridPlan,
  id: string,
  label: (id: string) => string,
): Progress {
  const blocked = plan.blocked.get(id);
  return {
    status: plan.entries[id]?.status ?? "pending",
    period: plan.entries[id]?.period ?? null,
    enrollment: plan.entries[id]?.enrollment ?? 1,
    available: plan.available.has(id),
    blocked: blocked && {
      ...blocked,
      missingLabels: blocked.missing.map(label),
    },
  };
}

/** Texto del estado, el mismo que se ve en la tarjeta. */
function statusText(p: Progress): string | null {
  if (p.status !== "pending" && p.status !== "failed") {
    return STATUS_LABEL[p.status];
  }
  const failed = p.status === "failed" ? `${STATUS_LABEL.failed}. ` : "";
  if (p.available)
    return p.status === "failed" ? STATUS_LABEL.failed : "Disponible";
  if (p.blocked?.kind === "next") return `${failed}Próximo ciclo`;
  if (p.blocked) return `${failed}Bloqueado: ${missingText(p.blocked)}`;
  return p.status === "failed" ? STATUS_LABEL.failed : null;
}

function missingText(b: { missingLabels: string[]; creditsShort: number }) {
  const parts = [];
  if (b.missingLabels.length) parts.push(`falta ${b.missingLabels.join(", ")}`);
  if (b.creditsShort) parts.push(`faltan ${b.creditsShort} cr aprobados`);
  return parts.join(" y ");
}

/** «Requiere 2 · Desbloquea 3»: la dependencia se lee sin seleccionar el curso. */
function relationText(entry: CurriculumEntry, unlocks: number): string {
  const requires = entry.prerequisites.length;
  const parts = [];
  if (requires || entry.minCredits) {
    parts.push(
      `Requiere ${[
        requires ? String(requires) : null,
        entry.minCredits ? `${entry.minCredits} cr` : null,
      ]
        .filter(Boolean)
        .join(" + ")}`,
    );
  }
  if (unlocks) parts.push(`Desbloquea ${unlocks}`);
  return parts.join(" · ");
}

function CourseNode({
  ref,
  entry,
  chosenName,
  groupName,
  role,
  dimmed,
  unlocks,
  onSelect,
  progress,
}: {
  ref: (node: HTMLElement | null) => void;
  entry: CurriculumEntry;
  chosenName?: string;
  groupName?: string;
  role: Role | null;
  dimmed: boolean;
  /** Cuántos cursos lo exigen. */
  unlocks: number;
  onSelect: () => void;
  progress?: Progress;
}) {
  const sub = role === "selected" ? "opacity-80" : "text-muted-foreground";
  const done = progress?.status === "completed";
  const locked =
    progress?.status === "pending" && progress.blocked?.kind === "locked";
  const relation = relationText(entry, unlocks);
  const status = progress ? statusText(progress) : null;
  // Lo que oye un lector de pantalla: código, nombre, créditos, estado y dependencias.
  const accessibleName = [
    [entry.code, chosenName ?? entry.name].filter(Boolean).join(" "),
    entry.credits != null ? `${entry.credits} créditos` : null,
    status,
    relation ? `${relation.toLowerCase().replaceAll(" · ", ", ")}` : null,
    role && role !== "selected" ? ROLE_LABEL[role] : null,
  ]
    .filter(Boolean)
    .join(". ");
  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      aria-pressed={role === "selected"}
      aria-label={accessibleName}
      title={entry.name}
      className={cn(
        // Fondos siempre opacos: las flechas pasan por detrás y no deben verse a través de la tarjeta.
        "flex min-h-18 flex-col justify-between gap-1 rounded-lg border border-foreground/15 bg-card p-2 text-left text-xs shadow-sm shadow-foreground/5 outline-none transition-[opacity,colors] hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/60 motion-reduce:transition-none",
        entry.isSlot && "border-dashed bg-muted",
        // Bloqueado: apagado y con borde punteado, pero legible (no es lo mismo que atenuado).
        locked &&
          "border-dashed border-foreground/25 bg-[color-mix(in_oklab,var(--muted)_70%,var(--background))]",
        done &&
          "border-success/60 bg-[color-mix(in_oklab,var(--success)_10%,var(--card))]",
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
      <span
        className={cn(
          "line-clamp-3 font-medium leading-snug",
          locked && !role && "text-muted-foreground",
        )}
      >
        {entry.isSlot && !chosenName
          ? `${entry.name} · Elige curso`
          : (chosenName ?? entry.name)}
        {entry.isSlot && groupName && (
          <span className="block text-[0.7rem] font-normal opacity-80">
            {groupName}
          </span>
        )}
      </span>
      {progress && (
        <NodeProgress {...progress} selected={role === "selected"} />
      )}
      {relation && (
        <span className={cn("text-[0.7rem] leading-tight", sub)}>
          {relation}
        </span>
      )}
    </button>
  );
}

function Legend() {
  const items: [string, string][] = [
    ["bg-highlight", "Lo que requiere"],
    ["bg-highlight/55", "Cadena anterior"],
    ["bg-foreground", "Lo que desbloquea"],
  ];
  return (
    <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground">
      <li className="flex items-center gap-1.5">
        <span className="h-0.5 w-5 bg-foreground/40" />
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
        "animate-in fade-in duration-200 ease-out motion-reduce:animate-none md:slide-in-from-bottom-2",
        // El grafo es más alto que la pantalla: debajo de él, el detalle no se vería. En
        // escritorio flota en la esquina; en móvil va como hoja inferior.
        "md:fixed md:right-6 md:bottom-6 md:z-40 md:max-h-[calc(100dvh-7rem)] md:w-[26rem] md:overflow-y-auto md:shadow-[0_16px_40px_-12px_rgb(0_0_0/0.35)]",
        "max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:max-h-[45dvh] max-md:overflow-y-auto max-md:rounded-b-none max-md:border-x-0 max-md:border-b-0 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:shadow-[0_-12px_32px_-12px_rgb(0_0_0/0.35)] max-md:slide-in-from-bottom-8 max-md:duration-300",
      )}
    >
      <span
        aria-hidden="true"
        className="mx-auto -mt-1 h-1 w-10 rounded-full bg-border md:hidden"
      />
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-base font-semibold text-pretty">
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
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle"
          className={buttonVariants({
            variant: "ghost",
            size: "icon-sm",
            className: "-mt-1 -mr-1 shrink-0",
          })}
        >
          <X aria-hidden />
        </button>
      </div>
      {/* La ficha va arriba: en la hoja móvil, lo de abajo queda fuera de la vista. */}
      {(entry.courseId || plan?.entries[entry.id]?.chosenCourseId) && (
        <Link
          href={`/cursos/${entry.courseId ?? plan?.entries[entry.id]?.chosenCourseId}?malla=${curriculum.id}`}
          className={buttonVariants({
            variant: "outline",
            className: "h-auto justify-start gap-3 py-2 text-left",
          })}
        >
          <BookOpen aria-hidden className="size-4 shrink-0" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span>Ficha del curso</span>
            <span className="text-xs font-normal whitespace-normal text-muted-foreground">
              Sílabo, apuntes, exámenes y debates de la comunidad
            </span>
          </span>
          <ArrowRight aria-hidden className="size-4 shrink-0" />
        </Link>
      )}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1">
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
      {/* El avance va antes de la lista de electivos: es larga y lo sacaría de la vista. */}
      {plan && <PlanControls key={entry.id} entry={entry} plan={plan} />}
      {entry.isSlot && plan && (
        <ElectiveChooser entry={entry} curriculum={curriculum} plan={plan} />
      )}
    </section>
  );
}

function ElectiveChooser({
  entry,
  curriculum,
  plan,
}: {
  entry: CurriculumEntry;
  curriculum: CurriculumView;
  plan: GridPlan;
}) {
  const group = curriculum.electiveGroups.find(
    (g) => g.id === entry.electiveGroupId,
  );
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    { id: string; code: string | null; name: string }[]
  >([]);
  const [error, setError] = useState("");
  const chosen = plan.entries[entry.id]?.chosenCourseId;
  const options =
    group?.kind === "restricted"
      ? group.options
      : results.map((c) => ({
          id: c.id,
          courseId: c.id,
          code: c.code,
          name: c.name,
          credits: null,
          requires: [] as string[],
        }));
  async function search() {
    if (query.trim().length < 2 || query.trim().length > 20) return;
    const { data } = await api.GET(
      "/api/academic/universities/{university}/courses",
      {
        params: {
          path: { university: curriculum.university.slug },
          query: { query: query.trim() },
        },
      },
    );
    if (data) {
      setResults(data);
      setError("");
    } else setError("No pudimos buscar cursos. Inténtalo de nuevo.");
  }
  return (
    <section className="rounded-lg border p-3">
      <h3 className="font-medium">{group?.name ?? "Curso electivo"}</h3>
      {group?.description && (
        <p className="text-muted-foreground">{group.description}</p>
      )}
      {group?.kind !== "restricted" && (
        <div className="mt-2 flex flex-wrap gap-2">
          <label className="flex-1 text-xs">
            Buscar curso de {curriculum.university.name}
            <input
              value={query}
              maxLength={20}
              onChange={(e) => setQuery(e.target.value)}
              className="tap mt-1 w-full rounded-md border bg-background px-3 text-sm"
              placeholder="Nombre o código"
            />
          </label>
          <button
            type="button"
            onClick={search}
            className={buttonVariants({ variant: "outline" })}
          >
            Buscar
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {chosen && (
        <button
          type="button"
          onClick={() => plan.chooseCourse(entry.id, null)}
          className={buttonVariants({ variant: "outline", className: "mt-2" })}
        >
          Quitar elección
        </button>
      )}
      {options.length === 0 && group?.kind === "restricted" && (
        <p className="mt-2 text-muted-foreground">
          Aún no hay opciones registradas.
        </p>
      )}
      <ul className="mt-2 flex flex-col gap-2">
        {options.map((option) => (
          <li key={option.courseId} className="rounded-md border p-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">{option.name}</p>
                <p className="text-xs text-muted-foreground">
                  {option.code ?? "Sin código"}
                  {option.credits != null && ` · ${option.credits} créditos`}
                </p>
                {option.requires.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Requiere:{" "}
                    {option.requires
                      .map(
                        (id) =>
                          curriculum.entries.find((e) => e.id === id)?.name ??
                          id,
                      )
                      .join(", ")}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => plan.chooseCourse(entry.id, option.courseId)}
                disabled={
                  chosen === option.courseId ||
                  Object.entries(plan.entries).some(
                    ([id, e]) =>
                      id !== entry.id && e.chosenCourseId === option.courseId,
                  )
                }
                className={buttonVariants({ variant: "outline" })}
              >
                {chosen === option.courseId ? "Elegido" : "Elegir"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {group?.kind === "restricted" && (
        <ProposeOption
          curriculumId={curriculum.id}
          groupId={group.id}
          groupName={group.name}
        />
      )}
    </section>
  );
}

/** Estado del curso en el plan, dentro de su tarjeta (texto, no solo color). */
function NodeProgress({
  status,
  period,
  enrollment,
  available,
  blocked,
  selected,
}: Progress & { selected: boolean }) {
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
          "inline-flex items-center gap-0.5 font-medium",
          tone("text-foreground"),
        )}
      >
        <CircleDot aria-hidden className="size-3" />
        Disponible
      </span>
    );
  } else if (blocked?.kind === "next") {
    badge = (
      <span
        className={cn(
          "inline-flex items-center gap-0.5",
          tone("text-muted-foreground"),
        )}
      >
        <Clock aria-hidden className="size-3" />
        Próximo ciclo
      </span>
    );
  } else if (blocked) {
    const missing = [
      ...blocked.missingLabels,
      blocked.creditsShort ? `${blocked.creditsShort} cr` : null,
    ].filter(Boolean);
    badge = (
      <span
        className={cn(
          "inline-flex min-w-0 items-start gap-0.5 font-medium",
          tone("text-muted-foreground"),
        )}
      >
        <Lock aria-hidden className="mt-px size-3 shrink-0" />
        <span className="min-w-0">Falta: {missing.join(", ")}</span>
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
