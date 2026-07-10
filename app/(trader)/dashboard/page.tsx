"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "@/lib/api/hooks/useAccount";
import { Card } from "@/components/ui/Card";
import { KpiCard } from "@/components/ui/KpiCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { BalanceCompositionCard } from "@/components/domain/BalanceCompositionCard";
import { StageLadder } from "@/components/domain/StageLadder";
import { STAGE_CONFIG } from "@/lib/stages/stageConfig";
import type { StageLevel } from "@/lib/api/domainTypes";

export default function DashboardPage() {
  const router = useRouter();
  const { data: account, isLoading } = useAccount();

  useEffect(() => {
    if (!isLoading && account && account.status !== "Active") {
      router.replace("/onboarding");
    }
  }, [isLoading, account, router]);

  if (isLoading || !account || account.status !== "Active") {
    return (
      <div className="flex flex-col gap-[18px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px]">
          <Skeleton height={340} className="rounded-lg" />
          <Skeleton height={340} className="rounded-lg" />
        </div>
        <Skeleton height={220} className="rounded-lg" />
      </div>
    );
  }

  const stage = (account.currentStage ?? "Stage1") as StageLevel;
  const config = STAGE_CONFIG[stage];
  const composition = {
    insuredCapital: account.composition?.insuredCapital ?? 0,
    compensation: account.composition?.compensation ?? 0,
    profit: account.composition?.profit ?? 0,
    commission: account.composition?.commission ?? 0,
    total: account.composition?.total ?? 0,
  };

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px]">
        <BalanceCompositionCard
          composition={composition}
          mt5Login={account.mt5Login}
          mt5Balance={account.lastMt5Balance}
          lastTradeSyncAtUtc={account.lastTradeSyncAtUtc}
        />

        <div className="flex flex-col gap-[18px]">
          <div className="grid grid-cols-2 gap-3.5">
            <KpiCard
              eyebrow="Loss coverage"
              value={<>{config.coveragePercent}<span className="text-lg text-fg-muted">%</span></>}
              caption="of eligible loss, current stage"
            />
            <KpiCard
              eyebrow="Broker share"
              value={<>{config.brokerSharePercent}<span className="text-lg text-fg-muted">%</span></>}
              caption="on profit withdrawal"
            />
          </div>

          <Card className="flex-1 flex flex-col justify-center gap-2">
            <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">This cycle</span>
            <p className="text-sm text-fg-soft leading-relaxed">
              Live cycle P&amp;L and level-up progress need a trade-history feed this build
              doesn&apos;t have yet. Check the stage ladder below for your current coverage and
              the profit target for your next stage.
            </p>
          </Card>
        </div>
      </div>

      <StageLadder currentStage={stage} />
    </div>
  );
}
