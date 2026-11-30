"use client";

import { type FormEvent, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { UsernameField } from "@/components/auth/username-field";
import { Button } from "@/components/ui/button";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { looksLikeValidUsername, normalizeUsername } from "@/lib/auth/username";

/** Muestra el nombre de usuario y permite cambiarlo. */
export function UsernameEditor({
  current,
  onChanged,
}: {
  current: string | null;
  onChanged: (username: string) => void;
}) {
  const [editing, setEditing] = useState(current === null);
  const [value, setValue] = useState(current ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const next = normalizeUsername(value);
  const unchanged = next === current;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const { error } = await authClient.updateUser({ username: next });
    setPending(false);
    if (error) {
      setError(authErrorMessage(error));
      return;
    }
    onChanged(next);
    setEditing(false);
  }

  if (!editing) {
    return (
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">Usuario</span>
        <span className="flex items-center gap-2">
          <span>@{current}</span>
          <Button
            size="sm"
            variant="ghost"
            className="tap"
            onClick={() => {
              setValue(current ?? "");
              setEditing(true);
            }}
          >
            Cambiar
          </Button>
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <UsernameField value={value} onChange={setValue} current={current} />
      <FormError message={error} />
      <div className="flex gap-2">
        <Button
          type="submit"
          size="sm"
          disabled={pending || unchanged || !looksLikeValidUsername(value)}
        >
          {pending ? "Guardando…" : "Guardar"}
        </Button>
        {current !== null && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setEditing(false)}
          >
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
