"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { createContext, type ReactNode, use, useEffect, useState } from "react";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import type { ResourceSummary } from "@/lib/api/resources";
import { cn } from "@/lib/utils";

type Vote = "up" | "down";
type Access = "loading" | "anonymous" | "signed-in";
const Votes = createContext<{ access: Access; votes: Record<string, Vote> }>({
  access: "loading",
  votes: {},
});

/** Una consulta de sesión y una de votos para todo el curso. */
export function ResourceVotesProvider({
  courseId,
  children,
}: {
  courseId: string;
  children: ReactNode;
}) {
  const [access, setAccess] = useState<Access>("loading");
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  useEffect(() => {
    let alive = true;
    async function load() {
      const session = await api.GET("/api/me");
      if (!alive) return;
      if (session.response.status === 401 || !session.data) {
        setAccess("anonymous");
        return;
      }
      const result = await api.GET("/api/resources/my-votes", {
        params: { query: { courseId } },
      });
      if (!alive) return;
      setVotes(result.data?.votes ?? {});
      setAccess("signed-in");
    }
    void load();
    return () => {
      alive = false;
    };
  }, [courseId]);
  return <Votes value={{ access, votes }}>{children}</Votes>;
}

export function ResourceVoteControl({
  resource,
}: {
  resource: ResourceSummary;
}) {
  const { access, votes } = use(Votes);
  const [state, setState] = useState<{
    likes: number;
    dislikes: number;
    myVote: Vote | null;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [hint, setHint] = useState(false);
  const [error, setError] = useState("");
  const myVote = state ? state.myVote : (votes[resource.id] ?? null);
  const likes = state?.likes ?? resource.likes;
  const dislikes = state?.dislikes ?? resource.dislikes;

  async function vote(value: Vote) {
    if (access === "anonymous") {
      setHint(true);
      return;
    }
    if (access !== "signed-in" || pending) return;
    const next = myVote === value ? null : value;
    const before = { likes, dislikes, myVote };
    setState({
      likes: likes + Number(next === "up") - Number(myVote === "up"),
      dislikes: dislikes + Number(next === "down") - Number(myVote === "down"),
      myVote: next,
    });
    setError("");
    setPending(true);
    try {
      const result = await api.PUT("/api/resources/{id}/vote", {
        params: { path: { id: resource.id } },
        body: { value },
      });
      if (!result.data) {
        setState(before);
        setError(
          apiErrorMessage(
            result.error,
            "No pudimos guardar tu voto. Inténtalo de nuevo.",
          ),
        );
      } else setState(result.data);
    } catch {
      setState(before);
      setError("No pudimos guardar tu voto. Inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {(["up", "down"] as const).map((value) => {
          const Icon = value === "up" ? ThumbsUp : ThumbsDown;
          const label = value === "up" ? "Me sirvió" : "No me sirvió";
          return (
            <button
              key={value}
              type="button"
              aria-label={`${label}: ${value === "up" ? likes : dislikes}`}
              aria-pressed={myVote === value}
              disabled={pending || access === "loading"}
              onClick={() => void vote(value)}
              className={cn(
                "tap inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md px-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                myVote === value && "font-medium text-foreground",
              )}
            >
              <Icon aria-hidden className="size-4" />
              {value === "up" ? likes : dislikes}
            </button>
          );
        })}
      </div>
      {hint && (
        <p className="text-xs text-muted-foreground">
          Para votar,{" "}
          <Link href="/ingresar" className="underline underline-offset-2">
            inicia sesión
          </Link>
          .
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
