import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SkeletonRegion({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <output
      aria-label={label}
      aria-busy="true"
      className={cn("skeleton-region flex flex-col", className)}
    >
      <div aria-hidden="true" className="contents">
        {children}
      </div>
    </output>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    // En oscuro `muted` y `card` casi no se distinguen: la barra usa el texto al 10 %.
    <div
      aria-hidden="true"
      className={cn("rounded bg-muted dark:bg-foreground/10", className)}
    />
  );
}

export function SkeletonCard({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-xl border bg-card", className)}
    >
      {children}
    </div>
  );
}
