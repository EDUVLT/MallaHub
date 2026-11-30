"use client";

import { Library, ListPlus, Merge, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/utils";

type Role = components["schemas"]["MyProfile"]["role"];
const links = [
  {
    href: "/moderacion",
    label: "Moderación",
    icon: ShieldCheck,
    roles: ["moderator", "admin"],
  },
  {
    href: "/admin",
    label: "Catálogo",
    icon: Library,
    roles: ["editor", "admin"],
  },
  {
    href: "/admin/propuestas",
    label: "Propuestas de electivos",
    icon: ListPlus,
    roles: ["editor", "admin"],
  },
  {
    href: "/admin/unir-cursos",
    label: "Unir cursos",
    icon: Merge,
    roles: ["editor", "admin"],
  },
  { href: "/admin/equipo", label: "Equipo", icon: Users, roles: ["admin"] },
] as const;

export function PanelShell({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [role, setRole] = useState<Role | null>(null);
  useEffect(() => {
    api.GET("/api/me").then(({ data }) => setRole(data?.role ?? "user"));
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            {description}
          </p>
        </div>
        {actions}
      </header>
      <div className="grid min-w-0 gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
        <nav
          aria-label="Panel de equipo"
          className="-mx-4 min-w-0 overflow-x-auto px-4 lg:sticky lg:top-24 lg:mx-0 lg:self-start lg:overflow-visible lg:px-0"
        >
          {role === null ? (
            <SkeletonRegion
              label="Cargando navegación del panel"
              className="flex gap-2 lg:flex-col"
            >
              {links.map((item) => (
                <Skeleton
                  key={item.href}
                  className="h-11 w-36 shrink-0 rounded-lg lg:w-full"
                />
              ))}
            </SkeletonRegion>
          ) : (
            <div className="flex w-max gap-1 pb-1 lg:w-full lg:flex-col">
              {links
                .filter((item) =>
                  (item.roles as readonly string[]).includes(role),
                )
                .map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    className={cn(
                      "tap inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border-l-2 border-transparent px-3 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:w-full",
                      pathname === href &&
                        "border-highlight bg-muted font-medium",
                    )}
                  >
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {label}
                  </Link>
                ))}
            </div>
          )}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
