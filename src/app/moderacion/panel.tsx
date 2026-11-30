"use client";

import {
  CheckCheck,
  ClipboardList,
  Flag,
  Inbox,
  type LucideIcon,
  Timer,
} from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { formatHours, type ModerationSummary } from "@/lib/api/moderation";
import { cn } from "@/lib/utils";
import { History } from "./history";
import { ReportQueue } from "./report-queue";
import { ReviewQueue } from "./review-queue";

const TABS = [
  { id: "pendientes", label: "Pendientes", icon: Inbox },
  { id: "reportes", label: "Reportes", icon: Flag },
  { id: "historial", label: "Historial", icon: ClipboardList },
] as const;
type Tab = (typeof TABS)[number]["id"];

/** Indicadores arriba y tres pestañas: aportes pendientes, reportes e historial. */
export function ModerationPanel() {
  const [tab, setTab] = useState<Tab>("pendientes");
  const [summary, setSummary] = useState<ModerationSummary | null>(null);

  const refresh = useCallback(() => {
    api.GET("/api/moderation/summary").then(({ data }) => {
      if (data) setSummary(data);
    });
  }, []);
  useEffect(refresh, [refresh]);

  // Pestañas con flechas, como pide el patrón ARIA.
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const i = TABS.findIndex((t) => t.id === tab);
    const next =
      event.key === "ArrowRight"
        ? (i + 1) % TABS.length
        : event.key === "ArrowLeft"
          ? (i - 1 + TABS.length) % TABS.length
          : -1;
    if (next < 0) return;
    event.preventDefault();
    setTab(TABS[next].id);
    document.getElementById(`tab-${TABS[next].id}`)?.focus();
  }

  const count: Partial<Record<Tab, number>> = {
    pendientes: summary?.pendingResources,
    reportes: summary?.openReports,
  };

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          icon={Inbox}
          label="Aportes pendientes"
          value={summary?.pendingResources}
        />
        <Stat
          icon={Flag}
          label="Reportes abiertos"
          value={summary?.openReports}
          highlight={!!summary?.openReports}
        />
        <Stat
          icon={Timer}
          label="Revisión promedio"
          value={summary && formatHours(summary.avgReviewHours)}
          hint={summary ? `${summary.reviewed} en 30 días` : undefined}
        />
        <Stat
          icon={CheckCheck}
          label="Resolución de reportes"
          value={summary && formatHours(summary.avgResolutionHours)}
          hint={summary ? `${summary.resolvedReports} en 30 días` : undefined}
        />
      </dl>

      <div
        role="tablist"
        aria-label="Secciones de moderación"
        onKeyDown={onKey}
        className="flex gap-1 overflow-x-auto border-b [scrollbar-width:none]"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={cn(
              "-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              tab === t.id
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            <t.icon aria-hidden className="size-4" />
            {t.label}
            {!!count[t.id] && (
              <span className="rounded-full bg-highlight-soft px-1.5 text-xs text-highlight-foreground tabular-nums">
                {count[t.id]}
              </span>
            )}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        className="flex flex-col gap-4"
      >
        {tab === "pendientes" && <ReviewQueue onChange={refresh} />}
        {tab === "reportes" && <ReportQueue onChange={refresh} />}
        {tab === "historial" && <History onChange={refresh} />}
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  highlight,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string | undefined | null;
  hint?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-lg border bg-card p-3",
        highlight && "border-highlight",
      )}
    >
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon aria-hidden className="size-4" />
        {label}
      </dt>
      <dd className="font-semibold text-xl tabular-nums">{value ?? "…"}</dd>
      {hint && <dd className="text-xs text-muted-foreground">{hint}</dd>}
    </div>
  );
}
