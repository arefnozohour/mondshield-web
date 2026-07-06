import { Card } from "@/components/ui/Card";
import { PulseDot } from "@/components/ui/PulseDot";
import { decimalFade, fmtMoney } from "@/lib/format";

export interface BalanceComposition {
  insuredCapital: number;
  compensation: number;
  profit: number;
  commission: number;
  total: number;
}

const BUCKETS: {
  key: keyof Omit<BalanceComposition, "total">;
  label: string;
  note: string;
  fillClass: string;
}[] = [
  { key: "insuredCapital", label: "Insured capital", note: "Qualifying deposit, under coverage", fillClass: "bg-fg" },
  { key: "compensation", label: "Compensation", note: "Broker-paid, not insured", fillClass: "bg-fg-soft" },
  { key: "profit", label: "Profit", note: "Broker share applies on withdrawal", fillClass: "bg-fg-muted" },
  { key: "commission", label: "Commission", note: "Excluded from coverage", fillClass: "bg-line-strong" },
];

export function BalanceCompositionCard({
  composition,
  mt5Login,
}: {
  composition: BalanceComposition;
  mt5Login?: number | null;
}) {
  const total = decimalFade(composition.total);

  return (
    <Card>
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">
          <PulseDot />
          Balance composition
        </span>
        {mt5Login != null && <span className="text-[11px] text-fg-muted font-mono">MT5 · {mt5Login}</span>}
      </div>

      <div className="flex items-end gap-2.5 mb-[18px]">
        <span className="font-mono font-bold text-[38px] tracking-tight text-fg tabular-nums leading-none">
          {total.whole}
          <span className="text-fg-muted font-semibold">{total.cents}</span>
        </span>
        <span className="text-xs text-fg-muted mb-1">total account value</span>
      </div>

      <div className="flex h-3 rounded-pill overflow-hidden gap-0.5 bg-bg mb-[18px]">
        {BUCKETS.map((b) => {
          const amount = composition[b.key];
          const pct = composition.total ? (amount / composition.total) * 100 : 0;
          return pct > 0 ? (
            <div key={b.key} className={`${b.fillClass} rounded-xs`} style={{ width: `${pct}%` }} />
          ) : null;
        })}
      </div>

      <div className="flex flex-col gap-0.5">
        {BUCKETS.map((b) => {
          const amount = composition[b.key];
          const d = decimalFade(amount);
          return (
            <div key={b.key} className="flex items-center gap-3 py-2.5 border-t border-line">
              <span className={`size-[9px] rounded-xs flex-shrink-0 ${b.fillClass}`} />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="font-mono text-[10.5px] tracking-[.1em] uppercase text-fg-soft">{b.label}</span>
                <span className="text-[11.5px] text-fg-muted">{b.note}</span>
              </div>
              <span className="font-mono font-semibold text-sm text-fg tabular-nums" title={fmtMoney(amount)}>
                {d.whole}
                <span className="text-fg-muted font-normal">{d.cents}</span>
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
