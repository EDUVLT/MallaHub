import createClient from "openapi-fetch";
import type { paths } from "./schema";

/**
 * Cliente tipado de la API de MallaHub. Los tipos (`schema.d.ts`) se generan desde el
 * OpenAPI del backend con `pnpm api:types` (requiere el backend corriendo en local).
 *
 * - En el navegador usa rutas relativas (`/api/...`), que Next reenvía al backend.
 * - En el servidor (Server Components) llama directo a API_URL.
 */
export const api = createClient<paths>({
  baseUrl:
    typeof window === "undefined"
      ? (process.env.API_URL ?? "http://localhost:4000")
      : "",
  credentials: "include",
});
