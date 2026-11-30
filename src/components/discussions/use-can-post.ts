"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";

/** Quién puede escribir: estudiantes verificados y moderación (como en los recursos). */
export type PostAccess = "loading" | "anonymous" | "not-allowed" | "allowed";

export function useCanPost(): PostAccess {
  const [access, setAccess] = useState<PostAccess>("loading");
  useEffect(() => {
    let alive = true;
    api.GET("/api/me").then(({ data, response }) => {
      if (!alive) return;
      if (response.status === 401) return setAccess("anonymous");
      const allowed =
        !!data?.studentVerification ||
        data?.role === "moderator" ||
        data?.role === "admin";
      setAccess(allowed ? "allowed" : "not-allowed");
    });
    return () => {
      alive = false;
    };
  }, []);
  return access;
}
