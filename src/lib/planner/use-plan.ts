"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CurriculumView } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { useSession } from "@/lib/auth/client";
import {
  differences,
  fromServer,
  inferPrerequisites,
  isEmpty,
  normalize,
  type PlanEntries,
  type PlanEntry,
  type PlanStatus,
  type ServerPlan,
  toServer,
} from "./plan";
import { localPlan, mirrorPlan, type PlanMeta } from "./storage";

export type SyncState = "idle" | "saving" | "saved" | "offline" | "error";

export interface PlanVersion {
  entries: PlanEntries;
  updatedAt: string | null;
}

/** Dos versiones distintas del mismo plan: la del dispositivo y la de la cuenta. */
export interface PlanConflict {
  device: PlanVersion;
  account: PlanVersion & { revision: number };
}

const SAVE_DELAY_MS = 800;

/**
 * Plan personal de una malla.
 *
 * - Sin sincronizar (por defecto, y siempre sin sesión) vive solo en este dispositivo.
 * - Si el estudiante activa la sincronización, se guarda en su cuenta y este dispositivo
 *   mantiene un espejo para trabajar sin conexión.
 * - Si el dispositivo y la cuenta tienen versiones distintas (avance local de antes de
 *   iniciar sesión, o ediciones sin conexión mientras otro dispositivo también editó), no
 *   se mezcla nada: se expone `conflict` y el estudiante elige con `resolve`.
 */
export function usePlan(curriculum: CurriculumView, meta: PlanMeta) {
  const { data: session, isPending } = useSession();
  const userId = session?.user.id ?? null;
  const cid = curriculum.id;
  const validIds = useMemo(
    () => new Set(curriculum.entries.map((e) => e.id)),
    [curriculum.entries],
  );

  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"local" | "synced">("local");
  const [entries, setEntries] = useState<PlanEntries>({});
  const [conflict, setConflict] = useState<PlanConflict | null>(null);
  const [sync, setSync] = useState<SyncState>("idle");
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [undo, setUndo] = useState<{
    message: string;
    previous: PlanEntries;
  } | null>(null);

  // Lo que leen las funciones asíncronas: siempre el valor más reciente.
  const ref = useRef({
    entries: {} as PlanEntries,
    mode: "local" as "local" | "synced",
    userId: null as string | null,
    /** Versión del servidor sobre la que se edita (solo sincronizado). */
    revision: null as number | null,
    inFlight: false,
    again: false,
    timer: undefined as ReturnType<typeof setTimeout> | undefined,
    meta,
  });
  ref.current.userId = userId;
  ref.current.meta = meta;

  const clean = (e: PlanEntries) => normalize(e, validIds);

  function show(next: PlanEntries, nextMode: "local" | "synced") {
    ref.current.entries = next;
    ref.current.mode = nextMode;
    setEntries(next);
    setMode(nextMode);
  }

  /** Pasa a usar la versión de la cuenta y deja el dispositivo como su espejo. */
  function adopt(next: PlanEntries, revision: number, updatedAt?: string) {
    const uid = ref.current.userId;
    if (!uid) return;
    ref.current.revision = revision;
    mirrorPlan.write(cid, uid, {
      ...ref.current.meta,
      entries: next,
      revision,
      dirty: false,
      updatedAt,
    });
    // La copia local ya está en la cuenta: no se deja una segunda versión que confunda.
    localPlan.remove(cid);
    show(next, "synced");
    setConflict(null);
    setSync("saved");
  }

  /** Vuelve a guardar solo en este dispositivo. */
  function goLocal(next: PlanEntries) {
    const uid = ref.current.userId;
    if (uid) mirrorPlan.remove(cid, uid);
    ref.current.revision = null;
    if (isEmpty(next)) localPlan.remove(cid);
    else localPlan.write(cid, ref.current.meta, next);
    show(next, "local");
    setSync("idle");
  }

  async function fetchAccount(): Promise<{
    status: number;
    plan?: ServerPlan;
  } | null> {
    try {
      const { data, response } = await api.GET(
        "/api/planner/plans/{curriculumId}",
        { params: { path: { curriculumId: cid } } },
      );
      return { status: response.status, plan: data };
    } catch {
      return null;
    }
  }

  /** Compara la versión del dispositivo con la de la cuenta: igual → se adopta; si no, se pregunta. */
  function compare(device: PlanVersion, account: ServerPlan) {
    const fromAccount = clean(fromServer(account));
    if (differences(device.entries, fromAccount) === 0) {
      adopt(fromAccount, account.revision, account.updatedAt);
      return;
    }
    setConflict({
      device,
      account: {
        entries: fromAccount,
        updatedAt: account.updatedAt,
        revision: account.revision,
      },
    });
  }

  async function refetchAndCompare() {
    const res = await fetchAccount();
    if (res?.status === 200 && res.plan) {
      compare(
        { entries: ref.current.entries, updatedAt: new Date().toISOString() },
        res.plan,
      );
    } else if (res?.status === 404) {
      stoppedElsewhere();
    } else {
      setSync("offline");
    }
  }

  function stoppedElsewhere() {
    goLocal(ref.current.entries);
    setNotice(
      "La sincronización de esta malla se desactivó desde otro dispositivo. Tu avance quedó guardado solo en este dispositivo.",
    );
  }

  async function push() {
    const r = ref.current;
    if (!r.userId || r.revision === null || r.mode !== "synced") return;
    if (r.inFlight) {
      r.again = true;
      return;
    }
    r.inFlight = true;
    r.again = false;
    setSync("saving");
    const sent = r.entries;
    let res: Awaited<ReturnType<typeof api.PUT>> | null = null;
    try {
      res = await api.PUT("/api/planner/plans/{curriculumId}", {
        params: { path: { curriculumId: cid } },
        body: { baseRevision: r.revision, entries: toServer(sent) },
      });
    } catch {}
    r.inFlight = false;
    const status = res?.response.status;
    if (!res) {
      setSync("offline");
    } else if (status === 200 && res.data) {
      const saved = res.data as ServerPlan;
      r.revision = saved.revision;
      const dirty = r.entries !== sent;
      if (r.userId) {
        mirrorPlan.write(cid, r.userId, {
          ...r.meta,
          entries: r.entries,
          revision: saved.revision,
          dirty,
        });
      }
      if (dirty || r.again) void push();
      else setSync("saved");
    } else if (status === 409) {
      await refetchAndCompare();
    } else if (status === 404) {
      stoppedElsewhere();
    } else {
      setSync("error");
    }
  }

  // Carga inicial y cada vez que cambia la sesión (iniciar o cerrar sesión).
  // biome-ignore lint/correctness/useExhaustiveDependencies: las funciones leen `ref`; recargar solo depende de la malla y de la cuenta
  useEffect(() => {
    if (isPending) return;
    let cancelled = false;
    setReady(false);
    setConflict(null);
    (async () => {
      const local = localPlan.read(cid);
      const localEntries = clean(local?.entries ?? {});
      if (!userId) {
        ref.current.revision = null;
        show(localEntries, "local");
        setSync("idle");
        setReady(true);
        return;
      }
      const mirror = mirrorPlan.read(cid, userId);
      const res = await fetchAccount();
      if (cancelled) return;

      if (res?.status === 200 && res.plan) {
        const account = res.plan;
        if (mirror) {
          const device = clean(mirror.entries);
          if (mirror.dirty && differences(device, clean(fromServer(account)))) {
            if (mirror.revision === account.revision) {
              // Solo este dispositivo cambió (p. ej. sin conexión): se sube.
              ref.current.revision = account.revision;
              show(device, "synced");
              void push();
            } else {
              show(device, "synced");
              compare(
                { entries: device, updatedAt: mirror.updatedAt },
                account,
              );
            }
          } else {
            adopt(
              clean(fromServer(account)),
              account.revision,
              account.updatedAt,
            );
          }
        } else if (!isEmpty(localEntries)) {
          // Avance local de antes y un plan ya sincronizado en la cuenta.
          show(localEntries, "local");
          compare(
            { entries: localEntries, updatedAt: local?.updatedAt ?? null },
            account,
          );
        } else {
          adopt(
            clean(fromServer(account)),
            account.revision,
            account.updatedAt,
          );
        }
      } else if (res?.status === 404) {
        if (mirror) {
          // Estaba sincronizado y se desactivó desde otro dispositivo.
          ref.current.entries = isEmpty(localEntries)
            ? clean(mirror.entries)
            : localEntries;
          stoppedElsewhere();
        } else {
          ref.current.revision = null;
          show(localEntries, "local");
          setSync("idle");
        }
      } else if (mirror) {
        // Sin conexión: se trabaja sobre el espejo y se sube al volver.
        ref.current.revision = mirror.revision;
        show(clean(mirror.entries), "synced");
        setSync("offline");
      } else {
        show(localEntries, "local");
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [cid, userId, isPending]);

  // Al recuperar la conexión, se sube lo pendiente.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `push` lee `ref`
  useEffect(() => {
    const onOnline = () => {
      if (ref.current.mode === "synced") void push();
    };
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("online", onOnline);
      clearTimeout(ref.current.timer);
    };
  }, []);

  function update(fn: (prev: PlanEntries) => PlanEntries) {
    const r = ref.current;
    const next = clean(fn(r.entries));
    r.entries = next;
    setEntries(next);
    if (r.mode === "local") {
      if (isEmpty(next)) localPlan.remove(cid);
      else localPlan.write(cid, r.meta, next);
      return;
    }
    if (r.userId && r.revision !== null) {
      mirrorPlan.write(cid, r.userId, {
        ...r.meta,
        entries: next,
        revision: r.revision,
        dirty: true,
      });
    }
    setSync("saving");
    clearTimeout(r.timer);
    r.timer = setTimeout(() => void push(), SAVE_DELAY_MS);
  }

  /** "A, B, C y 4 más". */
  const names = (ids: string[]) => {
    const byId = new Map(curriculum.entries.map((e) => [e.id, e.name]));
    const list = ids.map((id) => byId.get(id) ?? "");
    return list.length > 4
      ? `${list.slice(0, 3).join(", ")} y ${list.length - 3} más`
      : list.join(", ");
  };

  /**
   * Cambio que además infiere prerrequisitos: si un curso está aprobado o en curso, toda su
   * cadena de prerrequisitos ya se aprobó (aunque haya sido en otro ciclo). Se avisa qué se
   * marcó, con opción a deshacer.
   */
  function updateInferring(
    fn: (prev: PlanEntries) => PlanEntries,
    touched: string[],
    message?: (inferred: number) => string | null,
    keep?: Set<string>,
  ) {
    const previous = ref.current.entries;
    const { entries: next, inferred } = inferPrerequisites(
      curriculum,
      fn(previous),
      touched,
      keep,
    );
    update(() => next);
    const text =
      message?.(inferred.length) ??
      (inferred.length
        ? `También marcamos como completados sus prerrequisitos: ${names(inferred)}.`
        : null);
    setUndo(text ? { message: text, previous } : null);
  }

  const patch =
    (id: string, change: Partial<PlanEntry>) => (prev: PlanEntries) => ({
      ...prev,
      [id]: {
        status: prev[id]?.status ?? "pending",
        period: prev[id]?.period ?? null,
        enrollment: prev[id]?.enrollment ?? 1,
        chosenCourseId: prev[id]?.chosenCourseId ?? null,
        ...change,
      },
    });

  const setStatus = (id: string, status: PlanStatus) =>
    updateInferring(patch(id, { status }), [id]);

  const chooseCourse = (id: string, chosenCourseId: string | null) => {
    setUndo(null);
    update(patch(id, { chosenCourseId }));
  };

  const setPeriod = (id: string, period: string | null) => {
    setUndo(null);
    update(patch(id, { period }));
  };

  /** Veces matriculado: 1, 2 (bica), 3 (trica). */
  const setEnrollment = (id: string, enrollment: number) => {
    setUndo(null);
    update(patch(id, { enrollment }));
  };

  /** Marca como completados todos los cursos de un ciclo. */
  const completeTerm = (term: number) => {
    const ids = curriculum.entries
      .filter((e) => e.term === term)
      .map((e) => e.id);
    updateInferring((prev) => {
      const next = { ...prev };
      for (const id of ids)
        next[id] = { ...patch(id, {})(prev)[id], status: "completed" };
      return next;
    }, ids);
  };

  /**
   * Aplica lo importado del historial: manda sobre los cursos que trae; el resto del plan
   * se conserva. Después se infieren prerrequisitos (p. ej. cursos convalidados).
   */
  const importEntries = (imported: PlanEntries) =>
    updateInferring(
      (prev) => ({ ...prev, ...imported }),
      Object.keys(imported),
      (inferred) =>
        `Importamos ${Object.keys(imported).length} cursos de tu historial${
          inferred
            ? ` y marcamos ${inferred} prerrequisitos como completados (por ejemplo, convalidados)`
            : ""
        }.`,
      // Lo que dice el historial manda: la inferencia solo completa lo que no trae.
      new Set(Object.keys(imported)),
    );

  /** Copia entre mallas: conserva cada entrada del destino que ya tenga avance. */
  const copyEntries = (copied: PlanEntries) => {
    setUndo(null);
    update((prev) => {
      const next = { ...prev };
      for (const [id, entry] of Object.entries(copied)) {
        const current = prev[id];
        if (
          !current ||
          (current.status === "pending" &&
            !current.period &&
            !current.chosenCourseId)
        )
          next[id] = entry;
      }
      return next;
    });
  };

  /** Deshace el último cambio con inferencia o importación. */
  const undoLast = () => {
    if (!undo) return;
    const previous = undo.previous;
    setUndo(null);
    update(() => previous);
  };

  /** Activa la sincronización (el estudiante ya dio su consentimiento). */
  async function enableSync() {
    if (!ref.current.userId) return;
    setBusy(true);
    setNotice(null);
    try {
      const { data, response } = await api.PUT(
        "/api/planner/plans/{curriculumId}",
        {
          params: { path: { curriculumId: cid } },
          body: { baseRevision: null, entries: toServer(ref.current.entries) },
        },
      );
      if (response.status === 200 && data) {
        adopt(clean(fromServer(data)), data.revision, data.updatedAt);
      } else if (response.status === 409) {
        // Ya había un plan en la cuenta (activado desde otro dispositivo).
        const res = await fetchAccount();
        if (res?.status === 200 && res.plan) {
          compare(
            {
              entries: ref.current.entries,
              updatedAt: localPlan.read(cid)?.updatedAt ?? null,
            },
            res.plan,
          );
        }
      } else {
        setNotice("No pudimos activar la sincronización. Inténtalo de nuevo.");
      }
    } catch {
      setNotice("Sin conexión: no pudimos activar la sincronización.");
    } finally {
      setBusy(false);
    }
  }

  /** Deja de sincronizar: se borra de la cuenta y queda solo en este dispositivo. */
  async function disableSync() {
    setBusy(true);
    setNotice(null);
    try {
      const { response } = await api.DELETE(
        "/api/planner/plans/{curriculumId}",
        { params: { path: { curriculumId: cid } } },
      );
      if (response.status === 204 || response.status === 404) {
        clearTimeout(ref.current.timer);
        goLocal(ref.current.entries);
      } else {
        setNotice("No pudimos dejar de sincronizar. Inténtalo de nuevo.");
      }
    } catch {
      setNotice(
        "Sin conexión: inténtalo de nuevo cuando vuelvas a estar en línea.",
      );
    } finally {
      setBusy(false);
    }
  }

  /** El estudiante eligió qué versión conservar; la otra se descarta. */
  async function resolve(choice: "device" | "account") {
    if (!conflict) return;
    if (choice === "account") {
      adopt(conflict.account.entries, conflict.account.revision);
      return;
    }
    setBusy(true);
    try {
      const { data, response } = await api.PUT(
        "/api/planner/plans/{curriculumId}",
        {
          params: { path: { curriculumId: cid } },
          body: {
            baseRevision: conflict.account.revision,
            entries: toServer(conflict.device.entries),
          },
        },
      );
      if (response.status === 200 && data) {
        adopt(clean(fromServer(data)), data.revision, data.updatedAt);
      } else if (response.status === 409) {
        // Volvió a cambiar mientras se decidía: se pregunta con la versión nueva.
        ref.current.entries = conflict.device.entries;
        await refetchAndCompare();
      } else {
        setNotice("No pudimos guardar tu elección. Inténtalo de nuevo.");
      }
    } catch {
      setNotice(
        "Sin conexión: elige de nuevo cuando vuelvas a estar en línea.",
      );
    } finally {
      setBusy(false);
    }
  }

  return {
    ready,
    mode,
    entries,
    signedIn: !!userId,
    sync,
    conflict,
    notice,
    busy,
    dismissNotice: () => setNotice(null),
    undo: undo?.message ?? null,
    undoLast,
    dismissUndo: () => setUndo(null),
    setStatus,
    chooseCourse,
    setPeriod,
    setEnrollment,
    completeTerm,
    importEntries,
    copyEntries,
    enableSync,
    disableSync,
    resolve,
  };
}

export type PlanState = ReturnType<typeof usePlan>;
