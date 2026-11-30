import type { MetadataRoute } from "next";
import { isIndexable, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: isIndexable
      ? {
          userAgent: "*",
          allow: "/",
          disallow: [
            "/api/",
            "/admin",
            "/moderacion",
            "/perfil",
            "/ingresar",
            "/registro",
            "/recuperar",
            "/verificar",
            "/cursos/*/aportar",
            "/cursos/*/debates/nuevo",
          ],
        }
      : { userAgent: "*", disallow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
