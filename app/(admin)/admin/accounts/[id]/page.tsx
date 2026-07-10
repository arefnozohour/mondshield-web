"use client";

import { use, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Server, Eye, RefreshCw } from "lucide-react";
import { useAdminAccount, useReviewQueue } from "@/lib/api/hooks/useAdminCompensation";
import { useAdminAccountActivity, useAdminAccountMt5, useLevelUp, useReconcileMt5 } from "@/lib/api/hooks/useAdminAccounts";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TraderIdentityCard } from "@/components/domain/TraderIdentityCard";
import { BalanceCompositionCard } from "@/components/domain/BalanceCompositionCard";
import { Mt5CredentialsCard } from "@/components/domain/Mt5CredentialsCard";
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
          <BalanceCompositionCard
            composition={composition}
            mt5Login={account.mt5Login}
            mt5Balance={account.lastMt5Balance}
            lastTradeSyncAtUtc={account.lastTradeSyncAtUtc}
          />
          {account.status === "Active" && <Mt5SyncCard accountId={id} />}
          {account.status === "Active" && stage && <StageControlCard accountId={id} stage={stage} />}
          <AdminMt5Card accountId={id} mt5Login={account.mt5Login} />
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

// On-demand MT5 reconciliation: pulls trade history, books profit + commission into the ledger,
// and refreshes the MT5 balance. The hourly job does the same for every active account.
function Mt5SyncCard({ accountId }: { accountId: string }) {
  const reconcile = useReconcileMt5(accountId);
  const { notify } = useToast();

  const onSync = () => {
    reconcile.mutate(undefined, {
      onSuccess: (data) => {
        if (!data) {
          notify("MT5 reconciled", "success");
          return;
        }
        const pending = data.balanceOpsPendingReview ?? 0;
        const parts = [
          `Synced ${data.tradesApplied ?? 0} trade(s)`,
          `profit ${fmtMoney(data.profitApplied ?? 0)}`,
          `drift ${fmtMoney(data.drift ?? 0)}`,
          `${data.balanceOpsObserved ?? 0} balance op(s), ${pending} pending review`,
        ];
        notify(
          pending > 0 ? `${parts.join(" · ")} — resolve in the pending balance operations queue` : parts.join(" · "),
          "success",
        );
      },
      onError: () => notify("Couldn't reconcile this account with MT5", "danger"),
    });
  };

  return (
    <Card>
      <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">MT5 reconciliation</span>
      <div className="flex items-center justify-between gap-3 mt-3">
        <p className="text-[13px] text-fg-soft">
          Pull realized profit &amp; commission from MT5 and refresh the balance now.
        </p>
        <Button type="button" size="sm" variant="ghost" disabled={reconcile.isPending} onClick={onSync}>
          <RefreshCw className={`size-3.5 ${reconcile.isPending ? "animate-spin" : ""}`} strokeWidth={2} />
          {reconcile.isPending ? "Syncing…" : "Sync now"}
        </Button>
      </div>
      <p className="text-[11px] text-fg-muted mt-2.5">
        Runs automatically every hour; this triggers it immediately for this account.
      </p>
    </Card>
  );
}

// MT5 credentials are sensitive, so they aren't fetched with the rest of the account view — the
// admin has to explicitly reveal them, which is when the query actually runs.
function AdminMt5Card({ accountId, mt5Login }: { accountId: string; mt5Login?: number | null }) {
  const [revealed, setRevealed] = useState(false);
  const { data, isLoading } = useAdminAccountMt5(accountId, { enabled: revealed });

  if (!revealed) {
    return (
      <Card>
        <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">
          <Server className="size-3.5" strokeWidth={2} />
          MT5 trading account
        </span>
        <div className="flex items-center justify-between gap-3 mt-3.5">
          <p className="text-[13px] text-fg-soft">
            {mt5Login != null
              ? "Login and passwords are hidden. Reveal them for support or handoff."
              : "No MT5 account provisioned yet."}
          </p>
          {mt5Login != null && (
            <Button type="button" size="sm" variant="ghost" onClick={() => setRevealed(true)}>
              <Eye className="size-3.5" strokeWidth={2} />
              Reveal
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return <Mt5CredentialsCard data={data} isLoading={isLoading} />;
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
