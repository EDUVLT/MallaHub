"use client";

import { Search } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { usePagination } from "@/components/ui/use-pagination";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { ROLE_LABEL } from "@/lib/role-labels";
import { selectClass } from "../admin-gate";

type Member = components["schemas"]["TeamList"][number];
type History = components["schemas"]["TeamHistory"][number];
type Role = Member["role"];
const roles = ["user", "editor", "moderator", "admin"] as const;

function errorText(error: unknown, fallback: string): string {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  )
    return error.message;
  return fallback;
}

function RoleBadge({ role }: { role: Role }) {
  return (
    <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium">
      {ROLE_LABEL[role]}
    </span>
  );
}

export function Team() {
  const [staff, setStaff] = useState<Member[]>([]);
  const [history, setHistory] = useState<History[]>([]);
  const [results, setResults] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Member | null>(null);
  const [role, setRole] = useState<Role>("user");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const staffPaging = usePagination(staff, 10, "staff-title");
  const resultPaging = usePagination(results, 10, "search-title", query);
  const historyPaging = usePagination(history, 10, "history-title");

  const refresh = useCallback(async () => {
    const [teamResponse, historyResponse] = await Promise.all([
      api.GET("/api/admin/team"),
      api.GET("/api/admin/team/history"),
    ]);
    if (teamResponse.data) setStaff(teamResponse.data);
    if (historyResponse.data) setHistory(historyResponse.data);
    if (!teamResponse.data || !historyResponse.data)
      setError("No pudimos cargar el equipo. Vuelve a intentarlo.");
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSelected(null);
    setConfirming(false);
    if (query.trim().length < 3) {
      setError("Escribe al menos 3 caracteres para buscar.");
      return;
    }
    const { data, error: apiError } = await api.GET("/api/admin/users", {
      params: { query: { query: query.trim() } },
    });
    if (apiError) {
      setError(errorText(apiError, "No pudimos buscar cuentas."));
      return;
    }
    setResults(data ?? []);
  }

  function choose(member: Member) {
    setSelected(member);
    setRole(member.role);
    setNote("");
    setConfirming(false);
    setError("");
    setMessage("");
  }

  async function apply() {
    if (!selected) return;
    setBusy(true);
    setError("");
    setMessage("");
    const { error: apiError } = await api.PUT("/api/admin/users/{id}/role", {
      params: { path: { id: selected.id } },
      body: { role, ...(note.trim() ? { note: note.trim() } : {}) },
    });
    setBusy(false);
    if (apiError) {
      setError(errorText(apiError, "No pudimos cambiar el rol."));
      return;
    }
    setMessage(
      `El rol de ${selected.name} ahora es ${ROLE_LABEL[role]}. La persona tendrá que iniciar sesión de nuevo.`,
    );
    setSelected(null);
    setConfirming(false);
    setResults([]);
    setQuery("");
    await refresh();
  }

  return (
    <div className="flex flex-col gap-8">
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      {message && (
        <output className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">
          {message}
        </output>
      )}
      <section aria-labelledby="staff-title" className="space-y-3">
        <h2
          id="staff-title"
          tabIndex={-1}
          className="font-heading text-xl font-semibold scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Personas con acceso
        </h2>
        <div className="grid gap-2">
          {staff.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No hay integrantes para mostrar.
            </p>
          )}
          {staffPaging.visibleItems.map((person) => (
            <div
              key={person.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="min-w-0">
                <p className="font-medium">
                  {person.name}{" "}
                  {person.username && (
                    <span className="text-sm text-muted-foreground">
                      @{person.username}
                    </span>
                  )}
                </p>
                <p className="break-all text-sm text-muted-foreground">
                  {person.email}
                </p>
                {person.studentVerified && (
                  <p className="text-xs text-muted-foreground">
                    Estudiante verificado
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <RoleBadge role={person.role} />
                <Button variant="outline" onClick={() => choose(person)}>
                  Editar
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Pagination
          label="personas con acceso"
          page={staffPaging.page}
          total={staff.length}
          pageSize={10}
          onPageChange={staffPaging.setPage}
        />
      </section>
      <section aria-labelledby="search-title" className="space-y-3">
        <h2
          id="search-title"
          tabIndex={-1}
          className="font-heading text-xl font-semibold scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Buscar una cuenta
        </h2>
        <form onSubmit={search} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="team-query" className="sr-only">
            Correo, usuario o nombre
          </label>
          <Input
            id="team-query"
            className="tap"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            minLength={3}
            placeholder="Correo, usuario o nombre"
          />
          <Button type="submit">
            <Search aria-hidden="true" /> Buscar
          </Button>
        </form>
        {results.length === 0 && query.length >= 3 && (
          <p className="text-sm text-muted-foreground">
            No hay resultados para mostrar.
          </p>
        )}
        {resultPaging.visibleItems.map((person) => (
          <div
            key={person.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-3 text-sm"
          >
            <span className="min-w-0 break-words">
              {person.name} · {person.email}
            </span>
            <span className="flex items-center gap-2">
              <RoleBadge role={person.role} />
              <Button variant="outline" onClick={() => choose(person)}>
                Elegir
              </Button>
            </span>
          </div>
        ))}
        <Pagination
          label="resultados de cuentas"
          page={resultPaging.page}
          total={results.length}
          pageSize={10}
          onPageChange={resultPaging.setPage}
        />
      </section>
      {selected && (
        <section
          aria-labelledby="change-title"
          className="space-y-4 rounded-xl border border-border bg-card p-4"
        >
          <h2 id="change-title" className="font-heading text-xl font-semibold">
            Cambiar rol de {selected.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            Rol actual: {ROLE_LABEL[selected.role]}
          </p>
          <div className="grid gap-2">
            <label htmlFor="new-role" className="text-sm font-medium">
              Nuevo rol
            </label>
            <select
              id="new-role"
              className={`${selectClass} tap w-full`}
              value={role}
              onChange={(event) => {
                setRole(event.target.value as Role);
                setConfirming(false);
              }}
            >
              {roles.map((item) => (
                <option key={item} value={item}>
                  {ROLE_LABEL[item]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <label htmlFor="role-note" className="text-sm font-medium">
              Nota (opcional)
            </label>
            <Input
              id="role-note"
              className="tap"
              maxLength={500}
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                setConfirming(false);
              }}
            />
          </div>
          {confirming && (
            <p className="rounded-lg bg-muted p-3 text-sm">
              Confirmas cambiar a {selected.name} de {ROLE_LABEL[selected.role]}{" "}
              a {ROLE_LABEL[role]}. Se cerrarán sus sesiones activas.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={busy || role === selected.role}
              onClick={() => {
                if (confirming) void apply();
                else setConfirming(true);
              }}
            >
              {busy
                ? "Guardando…"
                : confirming
                  ? "Confirmar cambio"
                  : "Continuar"}
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => {
                setSelected(null);
                setConfirming(false);
              }}
            >
              Cancelar
            </Button>
          </div>
        </section>
      )}
      <section aria-labelledby="history-title" className="space-y-3">
        <h2
          id="history-title"
          tabIndex={-1}
          className="font-heading text-xl font-semibold scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Historial de roles
        </h2>
        {history.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Todavía no hay cambios registrados.
          </p>
        )}
        <ol className="space-y-2">
          {historyPaging.visibleItems.map((entry) => (
            <li
              key={entry.id}
              className="rounded-lg border border-border bg-card p-3 text-sm"
            >
              <p className="font-medium">
                {entry.targetName ?? "Cuenta eliminada"}
                {entry.targetUsername && ` (@${entry.targetUsername})`}:{" "}
                {ROLE_LABEL[entry.previousRole]} → {ROLE_LABEL[entry.role]}
              </p>
              <p className="text-muted-foreground">
                Por {entry.actorName}
                {entry.actorUsername && ` (@${entry.actorUsername})`} ·{" "}
                {new Date(entry.createdAt).toLocaleString("es-PE")}
              </p>
              {entry.note && <p className="mt-1 break-words">{entry.note}</p>}
            </li>
          ))}
        </ol>
        <Pagination
          label="historial de roles"
          page={historyPaging.page}
          total={history.length}
          pageSize={10}
          onPageChange={historyPaging.setPage}
        />
      </section>
    </div>
  );
}
