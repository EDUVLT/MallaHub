import { headers } from "next/headers";
import createClient from "openapi-fetch";
import type { paths } from "./schema";

/**
 * Cliente de la API para Server Components. Llama directo a API_URL y reenvía la IP del
 * visitante con el mismo mecanismo que `proxy.ts` (secreto + X-Vercel-Forwarded-For): sin
 * esto, todas las visitas renderizadas en el servidor compartirían la IP de Vercel y el
 * límite de peticiones de la API.
 *
 * Lee los headers de la petición, así que solo se usa dentro de un `<Suspense>`.
 */
export async function serverApi() {
  const incoming = await headers();
  const forwarded = new Headers();
  const secret = process.env.MALLAHUB_PROXY_SECRET;
  const ip =
    incoming.get("x-vercel-forwarded-for") ??
    incoming.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (secret && ip) {
    forwarded.set("x-mallahub-proxy", secret);
    forwarded.set("x-vercel-forwarded-for", ip);
  }

  return createClient<paths>({
    baseUrl: process.env.API_URL ?? "http://localhost:4000",
    headers: forwarded,
    cache: "no-store",
  });
}
