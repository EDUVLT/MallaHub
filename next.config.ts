import type { NextConfig } from "next";

// URL de la API de MallaHub (repositorio MallaHub-backend).
// En Vercel se define como variable de entorno; en local apunta a `pnpm start:dev` del backend.
const apiUrl = process.env.API_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // El navegador siempre llama a /api/* del mismo dominio y Next lo reenvía al backend.
  // Así las cookies de sesión son de primera parte aunque el front esté en *.vercel.app.
  // La revisión de recursos pasó al panel de moderación (Fase 4).
  async redirects() {
    return [
      {
        source: "/admin/recursos",
        destination: "/moderacion",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
