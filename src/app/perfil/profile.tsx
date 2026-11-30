"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { signOut } from "@/lib/auth/client";
import { ROLE_LABEL } from "@/lib/role-labels";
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
    return <p className="text-sm text-muted-foreground">Cargando…</p>;
  }

  const verification = profile.studentVerification;
  const staff = profile.role !== "user";

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>{profile.name}</CardTitle>
          <CardDescription>{profile.email}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <UsernameEditor
            current={profile.username}
            onChanged={(username) => setProfile({ ...profile, username })}
          />
          {/* El rol solo importa a quien tiene uno distinto de «usuario». */}
          {staff && (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span className="text-muted-foreground">Rol</span>
              <span className="flex flex-wrap items-center justify-end gap-x-3">
                {ROLE_LABEL[profile.role]}
                {(profile.role === "moderator" || profile.role === "admin") && (
                  <Link
                    href="/moderacion"
                    className="tap inline-flex items-center underline underline-offset-4"
                  >
                    Moderación
                  </Link>
                )}
                {(profile.role === "admin" || profile.role === "editor") && (
                  <Link
                    href="/admin"
                    className="tap inline-flex items-center underline underline-offset-4"
                  >
                    Catálogo
                  </Link>
                )}
              </span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Estudiante</span>
            {verification ? (
              <span className="text-right">
                Verificado · {verification.institutionName}
              </span>
            ) : (
              <span className="text-right text-muted-foreground">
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
        </CardContent>
        <CardFooter className="justify-end">
          <Button variant="outline" onClick={onSignOut}>
            Cerrar sesión
          </Button>
        </CardFooter>
      </Card>

      <MyPlans />

      {(verification || staff) && <MyContributions />}

      <MyProposals />

      <DeleteAccount userId={profile.id} />
    </div>
  );
}
