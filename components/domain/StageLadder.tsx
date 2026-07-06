import { Check } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PulseDot } from "@/components/ui/PulseDot";
import { STAGE_ORDER, STAGE_CONFIG, stageIndex } from "@/lib/stages/stageConfig";
import type { StageLevel } from "@/lib/api/domainTypes";

export function StageLadder({ currentStage }: { currentStage: StageLevel }) {
  const curIndex = stageIndex(currentStage);

  return (
    <Card>
      <div className="flex items-center justify-between mb-[18px] flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">
          <PulseDot />
          Stage ladder
        </span>
        <span className="text-xs text-fg-soft">
          You are at <strong className="text-fg">{STAGE_CONFIG[currentStage].name}</strong>
        </span>
      </div>

      <div className="flex flex-col lg:flex-row gap-2.5 items-stretch">
        {STAGE_ORDER.map((level, i) => {
          const config = STAGE_CONFIG[level];
          const isCurrent = i === curIndex;
          const isDone = i < curIndex;
          const isFuture = i > curIndex;

          return (
            <div
              key={level}
              className={`relative flex-1 min-w-0 rounded-md pl-4 pr-3.5 py-3.5 lg:min-h-[118px] border
                ${isCurrent ? "border-accent bg-accent-soft" : "border-line bg-bg"}
                ${isFuture ? "opacity-[0.72]" : ""}`}
            >
              <span
                className={`absolute left-0 top-3.5 bottom-3.5 w-[3px] rounded-pill ${isCurrent ? "bg-accent" : "bg-transparent"}`}
              />
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-[11px] font-semibold ${isCurrent ? "text-accent-ink" : "text-fg-muted"}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                {isCurrent && (
                  <span className="font-mono text-[9px] tracking-[.1em] uppercase text-accent-ink bg-accent-soft px-1.5 py-0.5 rounded-pill font-semibold">
                    You
                  </span>
                )}
                {isDone && <Check className="size-[15px] text-fg-muted" strokeWidth={2.5} />}
              </div>
              <div className="font-display font-semibold text-[15px] text-fg mt-2">{config.name}</div>
              <div className="text-[10.5px] text-fg-muted min-h-[13px]">{config.subtitle}</div>
              <div className="flex gap-3.5 mt-3 pt-3 border-t border-line">
                <div className="flex flex-col">
                  <span className="text-[9.5px] font-mono tracking-[.08em] uppercase text-fg-muted">Cover</span>
                  <span className="font-mono font-semibold text-sm text-fg">{config.coveragePercent}%</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9.5px] font-mono tracking-[.08em] uppercase text-fg-muted">Share</span>
                  <span className="font-mono font-semibold text-sm text-fg">{config.brokerSharePercent}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-[18px] mt-4 text-[11.5px] text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="text-bull">↑</span>Hit profit target → move up one stage
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="text-bear">↓</span>Claim compensation → drop to Rebuild / Revival
        </span>
      </div>
    </Card>
  );
}
