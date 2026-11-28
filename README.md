# MallaHub

Plataforma web colaborativa de conocimiento académico de [EDUVLT](https://github.com/eduvlt): mallas curriculares, cursos y recursos organizados por país, universidad y carrera.

Este repositorio es el **frontend**. La API vive en [`eduvlt/MallaHub-backend`](https://github.com/eduvlt/MallaHub-backend).

## Stack

| Pieza | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, React 19, React Compiler) |
| Estilos | Tailwind CSS 4 + shadcn/ui |
| Cliente de API | `openapi-fetch` con tipos generados desde el OpenAPI del backend |
| Lint / formato | Biome |
| Hosting | Vercel |

## Desarrollo local

Requisitos: Node 24+, pnpm 11 y el backend corriendo en `http://localhost:4000`.

```bash
pnpm install
cp .env.example .env.local
pnpm dev          # http://localhost:3000
```

## Conexión con la API

- El navegador siempre llama a `/api/*` del propio dominio; `next.config.ts` reenvía esas rutas a `API_URL`. Así las cookies de sesión son de primera parte, aunque el sitio esté en `*.vercel.app`.
- Los Server Components llaman directo a `API_URL`.
- Cliente tipado: `src/lib/api/client.ts`.
- Cuando cambie la API, regenera los tipos con el backend corriendo:
  ```bash
  pnpm api:types   # actualiza src/lib/api/schema.d.ts (se versiona)
  ```

## Scripts

| Script | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` / `pnpm start` | Build y servidor de producción |
| `pnpm lint` / `pnpm format` | Biome |
| `pnpm typecheck` | TypeScript |
| `pnpm api:types` | Regenera los tipos de la API |

## Despliegue (Vercel)

Importar el repositorio en Vercel y definir `API_URL` (por ejemplo `https://api.<dominio>`).

## Licencia

Copyright © 2026 EDUVLT y colaboradores.

El código se distribuye bajo la [GNU Affero General Public License v3.0 o posterior](LICENSE) (`AGPL-3.0-or-later`). Puedes usarlo, modificarlo y desplegarlo, también con fines comerciales; si ofreces una versión modificada a través de una red, debes poner su código fuente a disposición de sus usuarios.

La documentación se publica bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Los materiales académicos publicados en la plataforma conservan la licencia y los derechos de cada recurso.

Para contribuir, lee [CONTRIBUTING.md](CONTRIBUTING.md) (los commits requieren firma DCO: `git commit -s`).
