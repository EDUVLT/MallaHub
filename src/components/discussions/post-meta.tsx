import { ShieldCheck } from "lucide-react";
import type { ThreadView } from "@/lib/api/discussions";
import { fullDate, timeAgo } from "@/lib/api/discussions";

/** Autor y fecha de un mensaje. Quien modera lleva una marca junto a su nombre. */
export function PostMeta({
  author,
  createdAt,
}: {
  author: ThreadView["author"];
  createdAt: string;
}) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
      <span className="font-medium text-foreground">{author.name}</span>
      {author.isStaff && (
        <span className="inline-flex items-center gap-0.5 rounded-md bg-muted px-1.5 py-px font-medium text-foreground">
          <ShieldCheck aria-hidden className="size-3" />
          Moderación
        </span>
      )}
      <span aria-hidden>·</span>
      <time dateTime={createdAt} title={fullDate(createdAt)}>
        {timeAgo(createdAt)}
      </time>
    </p>
  );
}
