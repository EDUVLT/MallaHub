import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Destination =
  | { hrefFor: (page: number) => string; onPageChange?: never }
  | { hrefFor?: never; onPageChange: (page: number) => void };

type Props = Destination & {
  label: string;
  page: number;
  total: number;
  pageSize: number;
};

export function pageFrom(
  value: string | string[] | undefined,
  total: number,
  pageSize: number,
) {
  const raw = Array.isArray(value) ? value[0] : value;
  const maximum = Math.max(1, Math.ceil(total / pageSize));
  if (!raw || !/^[1-9]\d*$/.test(raw)) return 1;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.min(parsed, maximum) : maximum;
}

function positions(page: number, last: number): (number | "ellipsis")[] {
  if (last <= 7) return Array.from({ length: last }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "ellipsis", last];
  if (page >= last - 3)
    return [1, "ellipsis", last - 4, last - 3, last - 2, last - 1, last];
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", last];
}

export function Pagination({
  label,
  page,
  total,
  pageSize,
  hrefFor,
  onPageChange,
}: Props) {
  const last = Math.ceil(total / pageSize);
  if (last <= 1) return null;
  const base = cn(
    buttonVariants({ variant: "outline", size: "icon" }),
    "min-h-11 min-w-11",
  );
  const destination = (
    target: number,
    content: React.ReactNode,
    className: string,
    name: string,
    current = false,
  ) =>
    hrefFor ? (
      <Link
        key={name}
        href={hrefFor(target)}
        scroll={false}
        aria-label={name}
        aria-current={current ? "page" : undefined}
        className={className}
      >
        {content}
      </Link>
    ) : (
      <button
        key={name}
        type="button"
        onClick={() => onPageChange?.(target)}
        aria-label={name}
        aria-current={current ? "page" : undefined}
        className={className}
      >
        {content}
      </button>
    );
  const arrow = (target: number, previous: boolean) => {
    const content = (
      <>
        {previous ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
        <span className="sr-only sm:not-sr-only">
          {previous ? "Anterior" : "Siguiente"}
        </span>
      </>
    );
    const style = cn(base, "gap-1 px-2 sm:w-auto");
    return target < 1 || target > last ? (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className={cn(style, "pointer-events-none opacity-50")}
      >
        {content}
      </button>
    ) : (
      destination(target, content, style, previous ? "Anterior" : "Siguiente")
    );
  };
  return (
    <nav
      aria-label={`Paginación de ${label}`}
      className="flex flex-wrap items-center justify-between gap-3 pt-2"
    >
      <p className="text-sm tabular-nums text-muted-foreground">
        Mostrando {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}{" "}
        de {total}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        {arrow(page - 1, true)}
        {positions(page, last).map((position, index) =>
          position === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden
              className="flex size-11 items-center justify-center text-muted-foreground"
            >
              …
            </span>
          ) : (
            destination(
              position,
              position,
              cn(
                base,
                "tabular-nums",
                position === page &&
                  "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background",
              ),
              `Página ${position}`,
              position === page,
            )
          ),
        )}
        {arrow(page + 1, false)}
      </div>
    </nav>
  );
}
