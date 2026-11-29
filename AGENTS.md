<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Movimiento

- Navegación entre páginas: `src/app/template.tsx` envuelve cada página en `PageTransition`
  (`<ViewTransition>` de React). El encabezado y el pie tienen `viewTransitionName` y no se mueven.
- Contenido que carga: usa `LoadingSwap` (`src/components/motion/transitions.tsx`) en lugar de
  `Suspense`.
- Aparición al hacer scroll: añade la clase `reveal` a un bloque (CSS ligado al scroll, sin JS).
- Tiempos y curvas en `globals.css` (`--duration-*`, `--ease-*`): lo que sale, rápido; lo que entra,
  con calma. Todo se desactiva con `prefers-reduced-motion`; respétalo en animaciones nuevas.
