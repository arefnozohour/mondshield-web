"use client";

import { use } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { useAdminAccount, useReviewQueue } from "@/lib/api/hooks/useAdminCompensation";
import { useAdminAccountActivity, useLevelUp } from "@/lib/api/hooks/useAdminAccounts";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TraderIdentityCard } from "@/components/domain/TraderIdentityCard";
import { BalanceCompositionCard } from "@/components/domain/BalanceCompositionCard";
import { ActivityFeed } from "@/components/domain/ActivityFeed";
import { useToast } from "@/components/ui/ToastProvider";
import { STAGE_CONFIG, STAGE_ORDER, stageIndex } from "@/lib/stages/stageConfig";
import type { StageLevel } from "@/lib/api/domainTypes";
import { fmtMoney } from "@/lib/format";
import { TrendingUp } from "lucide-react";

export default function AdminAccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: account, isLoading } = useAdminAccount(id);
  const { data: reviewQueue } = useReviewQueue();
  const { data: activity, isLoading: activityLoading } = useAdminAccountActivity(id);

  if (isLoading || !account) {
    return <Skeleton height={400} className="rounded-lg" />;
  }

  const stage = account.currentStage as StageLevel | null;
  const composition = {
    insuredCapital: account.composition?.insuredCapital ?? 0,
    compensation: account.composition?.compensation ?? 0,
    profit: account.composition?.profit ?? 0,
    commission: account.composition?.commission ?? 0,
    total: account.composition?.total ?? 0,
  };
  const openItems = (reviewQueue ?? []).filter((r) => r.accountId === id);

  return (
    <div className="flex flex-col gap-[18px]">
      <Breadcrumbs items={[{ label: "Worklist", href: "/admin" }, { label: "Account detail" }]} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px] items-start">
        <div className="flex flex-col gap-[18px]">
          <TraderIdentityCard
            accountId={id}
            fullName={account.fullName}
            email={account.email}
            stage={stage}
            mt5Login={account.mt5Login}
          />
          <BalanceCompositionCard composition={composition} mt5Login={account.mt5Login} />
          {account.status === "Active" && stage && <StageControlCard accountId={id} stage={stage} />}
        </div>

        <div className="flex flex-col gap-[18px]">
          <Card>
            <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">Open items</span>
            {openItems.length === 0 ? (
              <p className="text-sm text-fg-muted mt-3.5">Nothing awaiting a decision for this account.</p>
            ) : (
              <div className="flex flex-col gap-2.5 mt-3.5">
                {openItems.map((r) => (
                  <Link
                    key={r.id}
                    href={`/admin/compensation/${r.id}`}
                    className="flex gap-3 p-3.5 rounded-md bg-warn-soft hover:brightness-95 transition"
                  >
                    <AlertTriangle className="size-[19px] text-warn flex-shrink-0 mt-0.5" strokeWidth={2} />
                    <div>
                      <div className="text-sm font-semibold text-fg">
                        Compensation {r.id!.slice(0, 8).toUpperCase()} awaiting decision
                      </div>
                      <div className="text-xs text-fg-soft mt-0.5">
                        {STAGE_CONFIG[r.stageAtRequest as StageLevel]?.name ?? r.stageAtRequest} · est. payout{" "}
                        {fmtMoney(r.cappedAmount ?? 0)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <div>
            <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted block mb-3">
              Recent activity
            </span>
            {activityLoading ? (
              <Skeleton height={160} className="rounded-lg" />
            ) : (
              <ActivityFeed entries={activity ?? []} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StageControlCard({ accountId, stage }: { accountId: string; stage: StageLevel }) {
  const levelUp = useLevelUp(accountId);
  const { notify } = useToast();
  const config = STAGE_CONFIG[stage];
  const isTop = stageIndex(stage) === STAGE_ORDER.length - 1;
  const nextName = isTop ? null : STAGE_CONFIG[STAGE_ORDER[stageIndex(stage) + 1]].name;

  const onLevelUp = () => {
    levelUp.mutate(undefined, {
      onSuccess: (data) => notify(`Advanced to ${data?.currentStage ?? "the next stage"}`, "success"),
      onError: () => notify("Couldn't level up this account", "danger"),
    });
  };

  return (
    <Card>
      <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">Stage control</span>
      <div className="flex items-center justify-between gap-3 mt-3">
        <div>
          <div className="font-display text-base font-semibold text-fg">{config.name}</div>
          <div className="text-xs text-fg-muted">
            Coverage {config.coveragePercent}% · Broker share {config.brokerSharePercent}%
          </div>
        </div>
        {isTop ? (
          <span className="text-xs text-fg-muted">Top stage</span>
        ) : (
          <Button type="button" size="sm" variant="ghost" disabled={levelUp.isPending} onClick={onLevelUp}>
            <TrendingUp className="size-3.5" strokeWidth={2} />
            {levelUp.isPending ? "Leveling…" : `Level up → ${nextName}`}
          </Button>
        )}
      </div>
      <p className="text-[11px] text-fg-muted mt-2.5">
        Advances the trader one stage — confirm they met the profit target for this stage first.
      </p>
    </Card>
  );
}
