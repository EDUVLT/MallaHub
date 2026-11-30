import { Check, CircleDot, LoaderCircle, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type State = "done" | "progress" | "available" | "locked";

const STATE: Record<
  State,
  { label: string; icon: ReactNode; card: string; text: string }
> = {
  done: {
    label: "Completado",
    icon: <Check aria-hidden className="size-3" />,
    card: "border-success/40 bg-success/10",
    text: "text-success",
  },
  progress: {
    label: "En curso",
    icon: <LoaderCircle aria-hidden className="size-3" />,
    card: "border-info/60 bg-card",
    text: "text-info",
  },
  available: {
    label: "Disponible",
    icon: <CircleDot aria-hidden className="size-3" />,
    card: "bg-card",
    text: "text-foreground font-medium",
  },
  locked: {
    label: "Falta: CS1112",
    icon: <Lock aria-hidden className="size-3" />,
    card: "border-dashed bg-muted/70 text-muted-foreground",
    text: "text-muted-foreground",
  },
};

const COLUMNS: { code: string; name: string; state: State }[][] = [
  [
    { code: "CS1111", name: "Programación I", state: "done" },
    { code: "CS1021", name: "Matemáticas Discretas I", state: "done" },
    { code: "CC1101", name: "Cálculo de una variable", state: "done" },
  ],
  [
    { code: "CS1112", name: "Programación II", state: "progress" },
    { code: "CS1022", name: "Matemáticas Discretas II", state: "available" },
  ],
  [{ code: "CS2013", name: "Programación III", state: "locked" }],
];

/**
 * Ilustración del inicio: cómo se ve una malla con avance. Decorativa (la explica el texto de
 * abajo); en móvil va al final y se desliza en horizontal.
 */
export function GraphPreview() {
  return (
    <figure className="flex min-w-0 flex-col gap-3 md:self-center">
      <div
        aria-hidden
        className="-mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:overflow-visible md:px-0"
      >
        <div className="relative flex w-max items-center gap-10">
          {COLUMNS.map((column, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: columnas fijas de la ilustración
              key={i}
              className="relative flex w-36 flex-col gap-2.5"
            >
              {column.map((c) => (
                <Card key={c.code} {...c} />
              ))}
              {i < COLUMNS.length - 1 && (
                <span className="absolute top-1/2 -right-9 h-px w-8 bg-foreground/40 after:absolute after:-top-[3px] after:right-0 after:border-y-[3.5px] after:border-l-[6px] after:border-y-transparent after:border-l-foreground/40" />
              )}
            </div>
          ))}
        </div>
      </div>
      <figcaption className="text-sm text-muted-foreground">
        Marca lo que aprobaste: MallaHub te dice qué se desbloquea.
      </figcaption>
    </figure>
  );
}

function Card({
  code,
  name,
  state,
}: {
  code: string;
  name: string;
  state: State;
}) {
  const s = STATE[state];
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-lg border p-2 text-xs shadow-xs",
        s.card,
      )}
    >
      <span className="flex justify-between font-mono text-[0.7rem] text-muted-foreground">
        {code}
        <span>4 cr</span>
      </span>
      <span className="leading-snug">{name}</span>
      <span className={cn("flex items-center gap-1", s.text)}>
        {s.icon}
        {s.label}
      </span>
    </div>
  );
}
