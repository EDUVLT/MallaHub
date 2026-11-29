import { type NextRequest, NextResponse } from "next/server";

/**
 * Las peticiones a /api/* se reenvían al backend (rewrite de next.config.ts), así que la API
 * las recibe desde una IP de Vercel. Vercel manda la IP real en `x-vercel-forwarded-for`, y
 * este header secreto le prueba a la API que la petición pasó por aquí y no está falsificada.
 * Sin él, los límites de intentos tratarían a todos los usuarios como una sola IP.
 *
 * El secreto (MALLAHUB_PROXY_SECRET) solo existe en el servidor de Vercel y en el Nginx del
 * backend; nunca llega al navegador.
 */
const PROXY_HEADER = "x-mallahub-proxy";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  // Nunca aceptar el header si lo manda el cliente.
  headers.delete(PROXY_HEADER);

  const secret = process.env.MALLAHUB_PROXY_SECRET;
  if (secret) headers.set(PROXY_HEADER, secret);

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: "/api/:path*",
};
