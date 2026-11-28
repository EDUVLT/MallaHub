import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MallaHub",
  description:
    "Mallas curriculares, cursos y recursos académicos compartidos por la comunidad. Un proyecto de EDUVLT.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
        {/* AGPL-3.0 §13: los usuarios del servicio deben poder obtener el código fuente. */}
        <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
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
        </footer>
      </body>
    </html>
  );
}
