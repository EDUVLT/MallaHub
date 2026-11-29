"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Diálogo modal con `<dialog>` nativo (foco atrapado y Esc gratis). Con
 * `dismissible={false}` no se puede cerrar con Esc ni con el fondo: obliga a elegir.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  dismissible = true,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  dismissible?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: el clic en el fondo es solo un atajo de ratón; Esc ya cierra el <dialog>
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
      className={cn(
        "m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border bg-background p-0 text-foreground backdrop:bg-black/60 open:animate-in open:fade-in-0 open:zoom-in-95 motion-reduce:open:animate-none",
        className,
      )}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="font-semibold text-lg text-balance">
              {title}
            </h2>
            {description && (
              <div
                id={descriptionId}
                className="text-sm text-muted-foreground text-pretty"
              >
                {description}
              </div>
            )}
          </div>
          {dismissible && (
            <Button
              variant="ghost"
              onClick={onClose}
              className="min-h-11 min-w-11"
              aria-label="Cerrar"
            >
              <X aria-hidden />
            </Button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}
