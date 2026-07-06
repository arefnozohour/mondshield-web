import { Table } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Clock } from "lucide-react";
import { fmtDate } from "@/lib/format";
import type { ActivityType } from "@/lib/api/domainTypes";
import type { components } from "@/lib/api/generated/schema";

type ActivityEntryResponse = components["schemas"]["ActivityEntryResponse"];

// Display metadata per activity type. `credit` drives the amount color (money in = bull green,
// money out / neutral = default fg); stage-change rows carry no amount.
const TYPE_META: Record<ActivityType, { label: string; badge: "neutral" | "bull" | "bear" | "info" | "accent"; credit: boolean }> = {
  Deposit: { label: "Deposit", badge: "neutral", credit: true },
  Compensation: { label: "Compensation", badge: "bull", credit: true },
  Profit: { label: "Profit", badge: "bull", credit: true },
  Commission: { label: "Commission", badge: "neutral", credit: false },
  Withdrawal: { label: "Withdrawal", badge: "info", credit: false },
  StageUp: { label: "Stage up", badge: "accent", credit: false },
  StageDown: { label: "Stage down", badge: "bear", credit: false },
  Exit: { label: "Exit", badge: "bear", credit: false },
};

function meta(type: string | null | undefined) {
  return TYPE_META[(type ?? "") as ActivityType] ?? { label: type ?? "—", badge: "neutral" as const, credit: false };
}

function fmtAmount(amount: number | null | undefined, credit: boolean): string {
  if (amount == null) return "—";
  const abs = Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sign = credit ? "+" : amount < 0 ? "-" : "";
  return `${sign}$${abs}`;
}

export function ActivityFeed({ entries }: { entries: ActivityEntryResponse[] }) {
  return (
    <Table<ActivityEntryResponse>
      columns={[
        { key: "date", header: "Date", render: (e) => (e.occurredAtUtc ? fmtDate(e.occurredAtUtc) : "—") },
        { key: "type", header: "Type", render: (e) => <Badge variant={meta(e.type).badge}>{meta(e.type).label}</Badge> },
        { key: "detail", header: "Detail", render: (e) => e.label },
        {
          key: "amount",
          header: "Amount",
          align: "end",
          render: (e) => {
            const m = meta(e.type);
            return <span className={m.credit && e.amount != null ? "text-bull" : "text-fg"}>{fmtAmount(e.amount, m.credit)}</span>;
          },
        },
      ]}
      rows={entries}
      rowKey={(e) => `${e.occurredAtUtc}-${e.type}-${e.label}`}
      emptyState={
        <EmptyState
          icon={<Clock className="size-5 text-fg-muted" strokeWidth={1.8} />}
          title="No activity yet"
          description="Deposits, compensation, withdrawals, and stage changes will appear here as they happen."
        />
      }
      renderMobileCard={(e) => {
        const m = meta(e.type);
        return (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <Badge variant={m.badge}>{m.label}</Badge>
              <span className={`font-mono text-sm ${m.credit && e.amount != null ? "text-bull" : "text-fg"}`}>
                {fmtAmount(e.amount, m.credit)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-fg-muted">
              <span className="text-fg-soft">{e.label}</span>
              <span>{e.occurredAtUtc ? fmtDate(e.occurredAtUtc) : "—"}</span>
            </div>
          </div>
        );
      }}
    />
  );
}
