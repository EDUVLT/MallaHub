import { cn } from "@/lib/utils";

/**
 * Isotipo de EDUVLT: tres renglones y una barra sobre un libro abierto. Vectorizado del logo
 * original; usa `currentColor`, así que toma el color del texto (tinta o papel). Es
 * decorativo: va siempre junto al nombre.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 596 410"
      fill="currentColor"
      aria-hidden="true"
      className={cn("h-6 w-auto", className)}
    >
      <path d={MARK_PATH} />
    </svg>
  );
}

/** Trazo del isotipo de EDUVLT (viewBox 0 0 596 410). */
export const MARK_PATH =
  "M85 5h203v38H85zM85 110h203v37H85zM85 210h203v38H85zM475 5h45L365 275h-47zM7 250c113 12 233 60 291 110 58-50 178-98 291-110v88c-103 2-223 17-291 67C230 355 110 340 7 338z";

/** Logotipo de MallaHub: isotipo + nombre. */
export function MallaHubLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark className="h-5" />
      <span className="font-heading text-lg font-semibold tracking-tight">
        MallaHub
      </span>
    </span>
  );
}
