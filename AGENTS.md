<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Diseño

- Antes de tocar la interfaz, lee `DESIGN.md`: tokens, estados de curso (color + ícono + texto),
  flechas del grafo, utilidad `tap` y tono. Nunca emojis: íconos de Lucide o SVG propios.

## Movimiento

- Navegación entre páginas: `src/app/template.tsx` envuelve cada página en `PageTransition`
  (`<ViewTransition>` de React). El encabezado y el pie tienen `viewTransitionName` y no se mueven.
- Contenido que carga: usa `LoadingSwap` (`src/components/motion/transitions.tsx`) en lugar de
  `Suspense`.
- Aparición al hacer scroll: añade la clase `reveal` a un bloque (CSS ligado al scroll, sin JS).
- Tiempos y curvas en `globals.css` (`--duration-*`, `--ease-*`): lo que sale, rápido; lo que entra,
  con calma. Todo se desactiva con `prefers-reduced-motion`; respétalo en animaciones nuevas.

## Recursos (Fase 3)

- Página del curso (`/cursos/[id]`): sección «Recursos» renderizada en el servidor; el filtro por tipo es `?tipo=` (funciona sin JS).
- Aportar: `/cursos/[id]/aportar`. El formulario pide lo que exige la licencia según la procedencia (propio, terceros, sílabo institucional, material del docente con permiso, enlace).
- **Los archivos nunca pasan por Next ni por Vercel** (el proxy recorta cuerpos > 10 MB y Vercel > 4,5 MB): `submitResource` (`src/lib/api/resources.ts`) registra los datos por `/api`, sube con `PUT` directo al enlace firmado que devuelve la API y luego confirma. Descargar es un enlace a `/api/resources/:id/download`, que redirige a un enlace firmado.
- «Mis aportes» en `/perfil`; cola de revisión en `/moderacion` (moderadores y admins).
- Vista previa (`ResourcePreview`): PDF con `pdfjs-dist` (import dinámico, páginas bajo demanda) e imágenes, en un `<dialog>`.

## Moderación (Fase 4)

- «Reportar» (`components/moderation/report-button.tsx`) en recursos, cursos y mallas; sin sesión pide un correo de contacto opcional.
- Panel en `/moderacion` (moderadores y admins): indicadores, Pendientes, Reportes, Historial. `/admin/recursos` redirige ahí (`next.config.ts`).

## Planificador (Fase 5)

- Vive en la página de la malla (`planner.tsx` + `curriculum-grid.tsx`); la lógica está en `src/lib/planner/` (`plan.ts` puro, `storage.ts`, `use-plan.ts`).
- **Privacidad:** por defecto el avance se guarda solo en el navegador (`mallahub:plan:<malla>`). Solo con consentimiento explícito («Sincronizar con mi cuenta») va a la API; «Dejar de sincronizar» lo borra de la cuenta. Un plan sincronizado deja un espejo ligado al usuario (`mallahub:plan:<malla>:u:<usuario>`) que no se muestra sin sesión.
- **Nunca se mezclan versiones.** Si el dispositivo y la cuenta difieren (avance local de antes de iniciar sesión, o un 409 por edición desde otro dispositivo), `usePlan` expone `conflict` y un diálogo que no se puede cerrar obliga a elegir cuál conservar.
- Sin conexión se sigue editando sobre el espejo (`dirty`) y se sube al volver (`online`).
- `/perfil` → «Mis planes»: sincronizados (API) y los que solo están en este dispositivo (localStorage).
- Cada curso: estado (`pending` | `in_progress` | `completed` | `failed`), período `AAAA-E` (E: 0 verano, 1 ciclo 1, 2 ciclo 2; se elige con año + etapa) y veces matriculado (2 = bica, 3 = trica). Un desaprobado vuelve a «Puedes llevar ahora» con la etiqueta de su próxima matrícula.
- Los espacios electivos guardan `chosenCourseId` en el mismo plan local o sincronizado. Los grupos restringidos ofrecen opciones; los libres buscan cursos de la universidad. La elección sin estado ni período también se conserva. Las concentraciones cuentan créditos completados de sus cursos. En grupos restringidos, «¿Falta un curso? Propónlo» (`components/electives/propose-option.tsx`) envía una propuesta; editores y admins la revisan en `/admin/propuestas` y quien la propuso ve el resultado en su perfil.
- **Inferencia de prerrequisitos:** marcar un curso como completado o en curso completa toda su cadena de prerrequisitos (`inferPrerequisites` en `plan.ts`), con aviso y «Deshacer».
- **Importar historial UTEC** (`src/lib/planner/import-utec.ts` + `import-history.tsx`, solo en mallas de UTEC): Excel de Sistema académico → Mi avance académico → Historial académico. Se lee en el navegador con `read-excel-file/universal` y **nunca se sube**; no se guardan notas. Columnas por nombre; manda el último intento de cada curso (nota ≥ 11 aprobado, `-` en curso, resto desaprobado); cursos fuera de la malla van a espacios de electivo. Vista previa antes de aplicar; lo importado manda sobre la inferencia.

## Lanzamiento (Fase 6)

- Páginas de texto en `/ayuda`, `/ayuda/moderacion`, `/terminos` y `/privacidad`, con `DocPage` (`src/components/doc-page.tsx`, índice automático) y la utilidad CSS `doc` (`globals.css`). Enlazadas en el footer; el registro muestra que crear la cuenta acepta términos y privacidad.
- **Si cambia lo que se guarda o con quién se comparte** (nuevos datos, proveedores, analítica, plazos de backup), actualiza `/privacidad` y su fecha en el mismo cambio.
- «Eliminar mi cuenta» en `/perfil` (`delete-account.tsx`): `authClient.deleteUser({ password })`, borra las copias locales ligadas a la cuenta (`removeMirrorsOf`) y vuelve a `/?cuenta=eliminada`.
- El contacto público es `CONTACT_EMAIL` en `doc-page.tsx`.
