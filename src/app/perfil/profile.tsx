"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { signOut } from "@/lib/auth/client";
import { DeleteAccount } from "./delete-account";
import { MyContributions } from "./my-contributions";
import { MyPlans } from "./my-plans";
import { UsernameEditor } from "./username-editor";

type MyProfile = components["schemas"]["MyProfile"];

const ROLE_LABEL: Record<MyProfile["role"], string> = {
  user: "Usuario",
  moderator: "Moderador",
  admin: "Administrador",
};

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
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Rol</span>
            <span>{ROLE_LABEL[profile.role]}</span>
          </div>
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
        </CardContent>
      </Card>

      {!verification && (
        <p className="text-sm text-muted-foreground">
          Para aportar materiales necesitas una cuenta con correo institucional
          (por ahora, @utec.edu.pe).
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {profile.role === "admin" && (
          <Link href="/admin" className={buttonVariants()}>
            Administrar mallas
          </Link>
        )}
        {(profile.role === "admin" || profile.role === "moderator") && (
          <Link
            href="/moderacion"
            className={buttonVariants({ variant: "outline" })}
          >
            Moderación
          </Link>
        )}
        <Button variant="outline" onClick={onSignOut}>
          Cerrar sesión
        </Button>
      </div>

      <MyPlans />

      {(verification || profile.role !== "user") && <MyContributions />}

      <DeleteAccount userId={profile.id} />
    </div>
  );
}
