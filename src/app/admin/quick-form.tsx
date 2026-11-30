"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Formulario compacto de admin: `onSubmit` recibe los datos y devuelve un mensaje de
 * error o null. Se vacía al terminar bien.
 */
export function QuickForm({
  children,
  submitLabel,
  onSubmit,
  className,
  onSuccess,
}: {
  children: ReactNode;
  submitLabel: string;
  onSubmit: (data: FormData) => Promise<string | null>;
  className?: string;
  onSuccess?: () => void;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError("");
    const message = await onSubmit(new FormData(form));
    setPending(false);
    if (message) setError(message);
    else {
      form.reset();
      onSuccess?.();
    }
  }

  return (
    <form onSubmit={handle} className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-wrap items-end gap-2">
        {children}
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Guardando…" : submitLabel}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

/** Campo con etiqueta pequeña encima. */
export function Labeled({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: el control llega como children
    <label className={cn("flex flex-col gap-1 text-xs", className)}>
      <span className="text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
