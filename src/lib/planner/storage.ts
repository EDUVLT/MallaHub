import type { PlanEntries } from "./plan";

/**
 * Planes en el navegador (localStorage). Hay dos tipos de copia por malla:
 *
 * - **Local** (`mallahub:plan:<malla>`): el avance de quien no sincroniza. Es la única
 *   copia; nunca sale del dispositivo.
 * - **Espejo** (`mallahub:plan:<malla>:u:<usuario>`): copia de un plan sincronizado, ligada
 *   a la cuenta. Permite trabajar sin conexión y saber qué versión del servidor se editó.
 *   Al cerrar sesión no se muestra (otra persona en el mismo equipo no la ve).
 *
 * Todo acceso va en try/catch: en modo privado o con el almacenamiento bloqueado, el
 * planificador sigue funcionando, solo que no recuerda nada al recargar.
 */

const PREFIX = "mallahub:plan:";

export interface PlanMeta {
  /** "Ciencia de la Computación · Malla 2021 · UTEC" */
  label: string;
  path: string;
}

export interface LocalCopy extends PlanMeta {
  v: 1;
  entries: PlanEntries;
  updatedAt: string;
}

export interface MirrorCopy extends LocalCopy {
  /** Versión del servidor sobre la que se editó. */
  revision: number;
  /** Hay cambios que aún no llegan al servidor. */
  dirty: boolean;
}

const localKey = (curriculumId: string) => `${PREFIX}${curriculumId}`;
const mirrorKey = (curriculumId: string, userId: string) =>
  `${PREFIX}${curriculumId}:u:${userId}`;

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const value = JSON.parse(raw);
    return value?.v === 1 && value.entries ? (value as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin almacenamiento: el plan vive solo mientras la página está abierta.
  }
}

function remove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {}
}

export const localPlan = {
  read: (curriculumId: string) => read<LocalCopy>(localKey(curriculumId)),
  write: (curriculumId: string, meta: PlanMeta, entries: PlanEntries) =>
    write(localKey(curriculumId), {
      v: 1,
      ...meta,
      entries,
      updatedAt: new Date().toISOString(),
    } satisfies LocalCopy),
  remove: (curriculumId: string) => remove(localKey(curriculumId)),
};

export const mirrorPlan = {
  read: (curriculumId: string, userId: string) =>
    read<MirrorCopy>(mirrorKey(curriculumId, userId)),
  write: (
    curriculumId: string,
    userId: string,
    copy: Omit<MirrorCopy, "v" | "updatedAt"> & { updatedAt?: string },
  ) =>
    write(mirrorKey(curriculumId, userId), {
      v: 1,
      updatedAt: new Date().toISOString(),
      ...copy,
    } satisfies MirrorCopy),
  remove: (curriculumId: string, userId: string) =>
    remove(mirrorKey(curriculumId, userId)),
};

/** Borra las copias ligadas a una cuenta (al eliminarla). Los planes locales se quedan. */
export function removeMirrorsOf(userId: string) {
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(PREFIX) && key.endsWith(`:u:${userId}`))
        keys.push(key);
    }
    for (const key of keys) remove(key);
  } catch {}
}

/** Planes que solo viven en este dispositivo (para el perfil). */
export function listLocalPlans(): (LocalCopy & { curriculumId: string })[] {
  const out: (LocalCopy & { curriculumId: string })[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith(PREFIX) || key.includes(":u:")) continue;
      const copy = read<LocalCopy>(key);
      if (copy && Object.keys(copy.entries).length) {
        out.push({ ...copy, curriculumId: key.slice(PREFIX.length) });
      }
    }
  } catch {}
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
