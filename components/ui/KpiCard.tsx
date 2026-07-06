import type { ReactNode } from "react";
import { Card } from "./Card";
import { decimalFade } from "@/lib/format";

// design-system.md §10.2 — the decimal-fade pattern (cents muted) applied to every monetary KPI.
export interface KpiCardProps {
  eyebrow: string;
  /** A monetary amount rendered with the decimal-fade split, OR pre-formatted custom content. */
  value: number | ReactNode;
  caption?: string;
  badge?: ReactNode;
  className?: string;
}

export function KpiCard({ eyebrow, value, caption, badge, className = "" }: KpiCardProps) {
  const isMoney = typeof value === "number";
  const split = isMoney ? decimalFade(value) : null;

  return (
    <Card className={className}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-mono uppercase tracking-[0.16em] text-fg-muted">{eyebrow}</span>
        {badge}
      </div>
      <div className="mt-3 font-display text-3xl font-semibold tabular-nums">
        {split ? (
          <>
            {split.whole}
            <span className="text-fg-muted">{split.cents}</span>
          </>
        ) : (
          value
        )}
      </div>
      {caption && <div className="mt-1 text-sm text-fg-muted">{caption}</div>}
    </Card>
  );
}
