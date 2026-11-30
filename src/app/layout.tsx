import type { Metadata } from "next";
import { Geist, Geist_Mono, Jost } from "next/font/google";
import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";
import { NOJALO_WEB } from "@/components/nojalo-tip";
import { SiteHeader } from "@/components/site-header";
import { isIndexable, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Jost: geométrica de trazo amplio, la más cercana al logotipo de EDUVLT (títulos y marca).
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "MallaHub", template: "%s · MallaHub" },
  description:
    "Explora mallas curriculares y cursos por universidad, consulta prerrequisitos y recursos, y organiza tu avance académico ciclo por ciclo.",
  applicationName: "MallaHub",
  openGraph: { siteName: "MallaHub", locale: "es_PE", type: "website" },
  twitter: { card: "summary_large_image" },
  robots: { index: isIndexable, follow: isIndexable },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${jost.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
        {/* AGPL-3.0 §13: los usuarios del servicio deben poder obtener el código fuente. */}
        <footer
          style={{ viewTransitionName: "site-footer" }}
          className="flex flex-col items-center gap-2 border-t px-4 py-6 text-center text-sm text-muted-foreground"
        >
          <span className="inline-flex items-center gap-2 font-heading tracking-[0.2em] uppercase text-foreground">
            <BrandMark className="h-4" />
            Un proyecto de EDUVLT
          </span>
          <nav
            aria-label="Información"
            className="flex flex-wrap justify-center gap-x-4 gap-y-1"
          >
            {[
              ["/ayuda", "Ayuda"],
              ["/terminos", "Términos de uso"],
              ["/privacidad", "Privacidad"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="tap inline-flex items-center underline underline-offset-4 hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
          <span>
            También te puede servir:{" "}
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href={NOJALO_WEB}
              target="_blank"
              rel="noopener noreferrer"
            >
              Nojalo
            </a>
            , calculadora de notas ·{" "}
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href="https://horariosapp.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              UTEC Horarios
            </a>
          </span>
          <span>
            MallaHub es software libre (AGPL-3.0) ·{" "}
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href="https://github.com/eduvlt/MallaHub"
            >
              Código fuente
            </a>{" "}
            ·{" "}
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href="https://github.com/eduvlt/MallaHub-backend"
            >
              API
            </a>
          </span>
        </footer>
      </body>
    </html>
  );
}
