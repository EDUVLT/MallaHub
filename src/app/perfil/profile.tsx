"use client";

import { BadgeCheck, Library, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { signOut } from "@/lib/auth/client";
import { ROLE_LABEL } from "@/lib/role-labels";
import { cn } from "@/lib/utils";
import { DeleteAccount } from "./delete-account";
import { MyContributions } from "./my-contributions";
import { MyPlans } from "./my-plans";
import { MyProposals } from "./my-proposals";
import { UsernameEditor } from "./username-editor";

type MyProfile = components["schemas"]["MyProfile"];

export function Profile() {
  const router = useRouter();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [failed, setFailed] = useState(false);
  const [counts, setCounts] = useState<{
    plans?: number;
    contributions?: number;
    proposals?: number;
  }>({});
  const onPlans = useCallback(
    (count: number) => setCounts((old) => ({ ...old, plans: count })),
    [],
  );
  const onContributions = useCallback(
    (count: number) => setCounts((old) => ({ ...old, contributions: count })),
    [],
  );
  const onProposals = useCallback(
    (count: number) => setCounts((old) => ({ ...old, proposals: count })),
    [],
  );

  useEffect(() => {
    api.GET("/api/me").then(({ data, response }) => {
      if (response.status === 401) {
        router.replace("/ingresar");
        return;
      }
      if (data) setProfile(data);
      else setFailed(true);
    });
  }, [router]);

  async function onSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  if (failed) {
    return (
      <p role="alert" className="text-sm text-destructive">
        No pudimos cargar tu perfil. Inténtalo de nuevo más tarde.
      </p>
    );
  }
  if (!profile) {
    return (
      <SkeletonRegion
        label="Cargando tu perfil"
        className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]"
      >
        <SkeletonCard className="flex h-96 flex-col gap-4 rounded-lg p-4">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-52" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </SkeletonCard>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-2">
            {["planes", "aportes", "propuestas"].map((key) => (
              <SkeletonCard key={key} className="h-20 rounded-lg" />
            ))}
          </div>
          {["planes", "aportes", "propuestas"].map((key) => (
            <SkeletonCard key={key} className="h-40 rounded-lg" />
          ))}
        </div>
      </SkeletonRegion>
    );
  }

  const verification = profile.studentVerification;
  const staff = profile.role !== "user";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 rounded-lg border bg-card p-5 lg:sticky lg:top-24">
        <div
          className="flex size-16 items-center justify-center rounded-full bg-muted font-heading text-xl font-semibold"
          aria-hidden
        >
          {profile.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toLocaleUpperCase())
            .join("")}
        </div>
        <div>
          <h2 className="text-xl font-semibold">{profile.name}</h2>
          <p className="break-all text-sm text-muted-foreground">
            {profile.email}
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <UsernameEditor
            current={profile.username}
            onChanged={(username) => setProfile({ ...profile, username })}
          />
          <div className="flex flex-wrap gap-2">
            {staff && (
              <span className="rounded-full border bg-muted px-2.5 py-1 text-xs">
                Rol: {ROLE_LABEL[profile.role]}
              </span>
            )}
            {verification ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-success bg-success/10 px-2.5 py-1 text-xs text-success">
                <BadgeCheck aria-hidden className="size-4" />
                Estudiante verificado · {verification.institutionName}
              </span>
            ) : (
              <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
                No verificado
              </span>
            )}
          </div>
          {!verification && (
            <p className="text-muted-foreground">
              Para aportar materiales necesitas una cuenta con correo
              institucional (por ahora, @utec.edu.pe).
            </p>
          )}
        </div>
        {staff && (
          <div className="flex flex-col gap-2 border-t pt-4">
            {(profile.role === "moderator" || profile.role === "admin") && (
              <Link
                href="/moderacion"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "min-h-11 w-full",
                )}
              >
                <ShieldCheck aria-hidden className="size-4" />
                Moderación
              </Link>
            )}
            {(profile.role === "editor" || profile.role === "admin") && (
              <Link
                href="/admin"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "min-h-11 w-full",
                )}
              >
                <Library aria-hidden className="size-4" />
                Catálogo
              </Link>
            )}
          </div>
        )}
        <Button
          variant="outline"
          onClick={onSignOut}
          className="mt-auto min-h-11 w-full"
        >
          Cerrar sesión
        </Button>
      </aside>
      <div className="flex min-w-0 flex-col gap-4">
        <dl className="grid grid-cols-3 gap-2">
          {[
            ["Planes", counts.plans],
            ["Aportes", verification || staff ? counts.contributions : 0],
            ["Propuestas", counts.proposals],
          ].map(([label, count]) => (
            <div key={label} className="rounded-lg border bg-card p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">
                {count ?? "…"}
              </dd>
            </div>
          ))}
        </dl>
        <MyPlans onCount={onPlans} />
        {(verification || staff) && (
          <MyContributions onCount={onContributions} />
        )}
        <MyProposals onCount={onProposals} />
        <DeleteAccount userId={profile.id} />
      </div>
    </div>
  );
}
