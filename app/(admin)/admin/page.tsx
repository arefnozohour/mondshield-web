"use client";

import { useState } from "react";
import Link from "next/link";
import { UserCheck, Rocket, TrendingUp, ShieldCheck, Wallet, CalendarClock, Play, AlertTriangle } from "lucide-react";
import {
  useOnboardingQueue,
  useApproveKyc,
  useProvisionMt5,
  useActivateAccount,
} from "@/lib/api/hooks/useAdminAccounts";
import {
  useReviewQueue,
  useDueForPayout,
  useRunPayoutJob,
  useInFlightPayouts,
  useConfirmStuckPayout,
  useResetStuckPayout,
} from "@/lib/api/hooks/useAdminCompensation";
import { usePendingWithdrawals, useCompleteWithdrawal } from "@/lib/api/hooks/useAdminWithdrawals";
import { Card } from "@/components/ui/Card";
import { KpiCard } from "@/components/ui/KpiCard";
import { Table } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { STAGE_CONFIG } from "@/lib/stages/stageConfig";
import type { StageLevel, AccountStatus, CompensationRequestStatus } from "@/lib/api/domainTypes";
import { fmtMoney, fmtDate } from "@/lib/format";
import type { components } from "@/lib/api/generated/schema";

type AccountResponse = components["schemas"]["AccountResponse"];
type ProfitWithdrawalResponse = components["schemas"]["ProfitWithdrawalResponse"];
type CompensationRequestResponse = components["schemas"]["CompensationRequestResponse"];

const COMP_BADGE: Record<CompensationRequestStatus, "neutral" | "info" | "warn"> = {
  Submitted: "neutral",
  UnderReview: "info",
  Approved: "info",
  Rejected: "info",
  Paid: "info",
  Paying: "warn",
};

export default function AdminWorklistPage() {
  const { data: accounts, isLoading: accountsLoading } = useOnboardingQueue();
  const { data: compRequests, isLoading: compLoading } = useReviewQueue();
  const { data: withdrawals, isLoading: wdLoading } = usePendingWithdrawals();
  const { data: dueForPayout, isLoading: dueLoading } = useDueForPayout();
  const { data: inFlight, isLoading: inFlightLoading } = useInFlightPayouts();
  const runPayoutJob = useRunPayoutJob();
  const { notify } = useToast();

  const onRunPayoutJob = () => {
    runPayoutJob.mutate(undefined, {
      onSuccess: (data) =>
        notify(
          data?.paidCount ? `Payout job ran — ${data.paidCount} paid` : "Payout job ran — nothing was due",
          "success"
        ),
      onError: () => notify("Couldn't run the payout job", "danger"),
    });
  };

  const pendingKyc = (accounts ?? []).filter((a) => a.status === "PendingKyc");
  const kycApproved = (accounts ?? []).filter((a) => a.status === "KycApproved");
  const provisioned = (accounts ?? []).filter((a) => a.status === "Provisioned");

  const kpis = [
    { label: "KYC review", count: pendingKyc.length, icon: UserCheck },
    { label: "MT5 setup", count: kycApproved.length, icon: Rocket },
    { label: "Awaiting activation", count: provisioned.length, icon: TrendingUp },
    { label: "Compensation review", count: compRequests?.length ?? 0, icon: ShieldCheck },
    { label: "Due for payout", count: dueForPayout?.length ?? 0, icon: CalendarClock },
    { label: "Stuck payouts", count: inFlight?.length ?? 0, icon: AlertTriangle },
    { label: "Withdrawals pending", count: withdrawals?.length ?? 0, icon: Wallet },
  ];

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {kpis.map((k) => (
          <KpiCard key={k.label} eyebrow={k.label} value={<>{k.count}</>} caption="pending" badge={<k.icon className="size-4 text-fg-muted" strokeWidth={1.8} />} />
        ))}
      </div>

      <section>
        <h2 className="font-display text-base font-semibold text-fg mb-3">Onboarding queue</h2>
        {accountsLoading ? (
          <Skeleton height={140} className="rounded-lg" />
        ) : (accounts ?? []).length === 0 ? (
          <EmptyState icon={<Rocket className="size-5 text-fg-muted" strokeWidth={1.8} />} title="Onboarding queue is empty" description="No accounts are waiting on a KYC, provisioning, or activation step." />
        ) : (
          <div className="flex flex-col gap-2.5">
            {[...pendingKyc, ...kycApproved, ...provisioned].map((account) => (
              <OnboardingQueueRow key={account.accountId} account={account} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-base font-semibold text-fg mb-3">Compensation review queue</h2>
        {compLoading ? (
          <Skeleton height={140} className="rounded-lg" />
        ) : (
          <Table<CompensationRequestResponse>
            columns={[
              { key: "id", header: "Ticket", render: (r) => <span className="font-mono text-xs text-fg-soft">{r.id!.slice(0, 8).toUpperCase()}</span> },
              { key: "account", header: "Account", render: (r) => <span className="font-mono text-xs text-fg-soft">{r.accountId!.slice(0, 8).toUpperCase()}</span> },
              { key: "stage", header: "Stage", render: (r) => STAGE_CONFIG[r.stageAtRequest as StageLevel]?.name ?? r.stageAtRequest },
              { key: "loss", header: "Loss", align: "end", render: (r) => <span className="text-bear">{fmtMoney(r.lossAtRequest ?? 0)}</span> },
              { key: "payout", header: "Est. payout", align: "end", render: (r) => fmtMoney(r.cappedAmount ?? 0) },
              { key: "status", header: "Status", render: (r) => <Badge variant={COMP_BADGE[r.status as CompensationRequestStatus] ?? "neutral"}>{r.status}</Badge> },
            ]}
            rows={compRequests ?? []}
            rowKey={(r) => r.id!}
            onRowClick={(r) => {
              window.location.href = `/admin/compensation/${r.id}`;
            }}
            emptyState={<EmptyState icon={<ShieldCheck className="size-5 text-fg-muted" strokeWidth={1.8} />} title="No requests awaiting decision" />}
            renderMobileCard={(r) => (
              <Link href={`/admin/compensation/${r.id}`} className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-fg-soft">{r.id!.slice(0, 8).toUpperCase()}</span>
                  <Badge variant={COMP_BADGE[r.status as CompensationRequestStatus] ?? "neutral"}>{r.status}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-fg-muted">
                  <span>{STAGE_CONFIG[r.stageAtRequest as StageLevel]?.name ?? r.stageAtRequest}</span>
                  <span className="font-mono text-fg">{fmtMoney(r.cappedAmount ?? 0)}</span>
                </div>
              </Link>
            )}
          />
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
          <div>
            <h2 className="font-display text-base font-semibold text-fg">Due for payout</h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Approved requests scheduled for the next 27th–28th batch. The job runs automatically;
              trigger it manually only if needed.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={runPayoutJob.isPending}
            onClick={onRunPayoutJob}
          >
            <Play className="size-3.5" strokeWidth={2} />
            {runPayoutJob.isPending ? "Running…" : "Run payout job"}
          </Button>
        </div>
        {dueLoading ? (
          <Skeleton height={120} className="rounded-lg" />
        ) : (
          <Table<CompensationRequestResponse>
            columns={[
              { key: "id", header: "Ticket", render: (r) => <span className="font-mono text-xs text-fg-soft">{r.id!.slice(0, 8).toUpperCase()}</span> },
              { key: "account", header: "Account", render: (r) => <span className="font-mono text-xs text-fg-soft">{r.accountId!.slice(0, 8).toUpperCase()}</span> },
              { key: "stage", header: "Stage", render: (r) => STAGE_CONFIG[r.stageAtRequest as StageLevel]?.name ?? r.stageAtRequest },
              { key: "payout", header: "Payout", align: "end", render: (r) => fmtMoney(r.cappedAmount ?? 0) },
              { key: "scheduled", header: "Scheduled", render: (r) => (r.scheduledPayoutDateUtc ? fmtDate(r.scheduledPayoutDateUtc) : "—") },
            ]}
            rows={dueForPayout ?? []}
            rowKey={(r) => r.id!}
            emptyState={<EmptyState icon={<CalendarClock className="size-5 text-fg-muted" strokeWidth={1.8} />} title="Nothing due for payout" description="Approved requests scheduled for the current batch window will appear here." />}
            renderMobileCard={(r) => (
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-fg-soft">{r.id!.slice(0, 8).toUpperCase()}</span>
                  <span className="font-mono text-sm text-fg">{fmtMoney(r.cappedAmount ?? 0)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-fg-muted">
                  <span>{STAGE_CONFIG[r.stageAtRequest as StageLevel]?.name ?? r.stageAtRequest}</span>
                  <span>{r.scheduledPayoutDateUtc ? fmtDate(r.scheduledPayoutDateUtc) : "—"}</span>
                </div>
              </div>
            )}
          />
        )}
      </section>

      <section>
        <div className="mb-3">
          <h2 className="font-display text-base font-semibold text-fg">Stuck payouts — needs reconciliation</h2>
          <p className="text-xs text-fg-muted mt-0.5">
            A payout run claimed these but died before confirming. The MT5 credit may or may not have
            landed — check MT5 deal history (match the deal comment to the ticket id), then confirm
            paid or reset to approved. They are never auto-retried.
          </p>
        </div>
        {inFlightLoading ? (
          <Skeleton height={100} className="rounded-lg" />
        ) : (
          <Table<CompensationRequestResponse>
            columns={[
              { key: "id", header: "Ticket", render: (r) => <span className="font-mono text-xs text-fg-soft">{r.id!.slice(0, 8).toUpperCase()}</span> },
              { key: "account", header: "Account", render: (r) => <span className="font-mono text-xs text-fg-soft">{r.accountId!.slice(0, 8).toUpperCase()}</span> },
              { key: "stage", header: "Stage", render: (r) => STAGE_CONFIG[r.stageAtRequest as StageLevel]?.name ?? r.stageAtRequest },
              { key: "payout", header: "Payout", align: "end", render: (r) => fmtMoney(r.cappedAmount ?? 0) },
              { key: "status", header: "Status", render: (r) => <Badge variant={COMP_BADGE[r.status as CompensationRequestStatus] ?? "neutral"}>{r.status}</Badge> },
              { key: "action", header: "", render: (r) => <ReconcilePayoutActions request={r} /> },
            ]}
            rows={inFlight ?? []}
            rowKey={(r) => r.id!}
            emptyState={<EmptyState icon={<AlertTriangle className="size-5 text-fg-muted" strokeWidth={1.8} />} title="No stuck payouts" description="Payouts that fail mid-flight will surface here for manual reconciliation." />}
            renderMobileCard={(r) => (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-fg-soft">{r.id!.slice(0, 8).toUpperCase()}</span>
                  <span className="font-mono text-sm text-fg">{fmtMoney(r.cappedAmount ?? 0)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-fg-muted">
                  <span>{STAGE_CONFIG[r.stageAtRequest as StageLevel]?.name ?? r.stageAtRequest}</span>
                  <Badge variant={COMP_BADGE[r.status as CompensationRequestStatus] ?? "neutral"}>{r.status}</Badge>
                </div>
                <ReconcilePayoutActions request={r} />
              </div>
            )}
          />
        )}
      </section>

      <section>
        <h2 className="font-display text-base font-semibold text-fg mb-3">Withdrawals pending</h2>
        {wdLoading ? (
          <Skeleton height={140} className="rounded-lg" />
        ) : (
          <Table<ProfitWithdrawalResponse>
            columns={[
              { key: "account", header: "Account", render: (w) => <span className="font-mono text-xs text-fg-soft">{w.accountId!.slice(0, 8).toUpperCase()}</span> },
              { key: "requested", header: "Requested", align: "end", render: (w) => fmtMoney(w.requestedAmount ?? 0) },
              { key: "net", header: "Net to trader", align: "end", render: (w) => fmtMoney(w.netToTrader ?? 0) },
              { key: "date", header: "Requested on", render: (w) => (w.requestedAtUtc ? fmtDate(w.requestedAtUtc) : "—") },
              { key: "action", header: "", render: (w) => <CompleteWithdrawalButton withdrawalId={w.id!} /> },
            ]}
            rows={withdrawals ?? []}
            rowKey={(w) => w.id!}
            emptyState={<EmptyState icon={<Wallet className="size-5 text-fg-muted" strokeWidth={1.8} />} title="No withdrawals pending" />}
            renderMobileCard={(w) => (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-fg-soft">{w.accountId!.slice(0, 8).toUpperCase()}</span>
                  <span className="font-mono text-sm text-fg">{fmtMoney(w.netToTrader ?? 0)}</span>
                </div>
                <CompleteWithdrawalButton withdrawalId={w.id!} />
              </div>
            )}
          />
        )}
      </section>
    </div>
  );
}

function CompleteWithdrawalButton({ withdrawalId }: { withdrawalId: string }) {
  const complete = useCompleteWithdrawal();
  const { notify } = useToast();
  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      disabled={complete.isPending}
      onClick={(e) => {
        e.stopPropagation();
        complete.mutate(withdrawalId, {
          onSuccess: () => notify("Withdrawal marked complete", "success"),
          onError: () => notify("Couldn't complete this withdrawal", "danger"),
        });
      }}
    >
      {complete.isPending ? "Completing…" : "Mark completed"}
    </Button>
  );
}

function ReconcilePayoutActions({ request }: { request: CompensationRequestResponse }) {
  const confirmPaid = useConfirmStuckPayout();
  const resetApproved = useResetStuckPayout();
  const { notify } = useToast();
  const busy = confirmPaid.isPending || resetApproved.isPending;
  const ticket = request.id!.slice(0, 8).toUpperCase();

  const onConfirmPaid = () => {
    if (!window.confirm(`Confirm ticket ${ticket} as PAID?\n\nOnly do this after verifying in MT5 that the ${fmtMoney(request.cappedAmount ?? 0)} credit actually landed. This records the payout without crediting MT5 again.`)) return;
    confirmPaid.mutate(request.id!, {
      onSuccess: () => notify(`Ticket ${ticket} confirmed paid`, "success"),
      onError: () => notify("Couldn't confirm this payout", "danger"),
    });
  };

  const onResetApproved = () => {
    if (!window.confirm(`Reset ticket ${ticket} to APPROVED?\n\nOnly do this after verifying in MT5 that the credit did NOT land. The next payout run will credit it. Resetting a request whose credit already landed causes a DOUBLE payment.`)) return;
    resetApproved.mutate(request.id!, {
      onSuccess: () => notify(`Ticket ${ticket} reset to approved`, "success"),
      onError: () => notify("Couldn't reset this payout", "danger"),
    });
  };

  return (
    <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
      <Button type="button" size="sm" variant="accent" disabled={busy} onClick={onConfirmPaid}>
        {confirmPaid.isPending ? "Confirming…" : "Confirm paid"}
      </Button>
      <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={onResetApproved}>
        {resetApproved.isPending ? "Resetting…" : "Reset to approved"}
      </Button>
    </div>
  );
}

const STATUS_ACTION_LABEL: Record<AccountStatus, string> = {
  PendingKyc: "Approve KYC",
  KycApproved: "Provision MT5",
  Provisioned: "Activate",
  Active: "",
  Exited: "",
};

function OnboardingQueueRow({ account }: { account: AccountResponse }) {
  const [expanded, setExpanded] = useState(false);
  // Pre-fill the MT5 provisioning form from the trader's own registered identity.
  const [fullName, setFullName] = useState(account.fullName ?? "");
  const [email, setEmail] = useState(account.email ?? "");
  const [depositAmount, setDepositAmount] = useState("2000");
  const { notify } = useToast();

  const approveKyc = useApproveKyc(account.accountId!);
  const provisionMt5 = useProvisionMt5(account.accountId!);
  const activate = useActivateAccount(account.accountId!);

  const status = account.status as AccountStatus;
  const busy = approveKyc.isPending || provisionMt5.isPending || activate.isPending;

  const onPrimaryAction = () => {
    if (status === "PendingKyc") {
      approveKyc.mutate(undefined, {
        onSuccess: () => notify("KYC approved", "success"),
        onError: () => notify("Couldn't approve KYC", "danger"),
      });
      return;
    }
    setExpanded((v) => !v);
  };

  const onProvisionSubmit = () => {
    if (!fullName.trim() || !email.trim()) return;
    provisionMt5.mutate(
      { fullName, email },
      {
        onSuccess: (data) => {
          notify(`MT5 account ${data?.mt5Login ?? ""} provisioned`, "success");
          setExpanded(false);
        },
        onError: () => notify("Couldn't provision the MT5 account", "danger"),
      }
    );
  };

  const onActivateSubmit = () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) return;
    activate.mutate(amount, {
      onSuccess: () => {
        notify("Account activated", "success");
        setExpanded(false);
      },
      onError: () => notify("Couldn't activate this account", "danger"),
    });
  };

  return (
    <Card density="compact">
      <div className="flex items-center gap-3 flex-wrap">
        <Link
          href={`/admin/accounts/${account.accountId}`}
          className="flex flex-col leading-tight min-w-0 group"
        >
          <span className="text-sm font-medium text-fg group-hover:text-accent-ink truncate">
            {account.fullName?.trim() || account.accountId!.slice(0, 8).toUpperCase()}
          </span>
          {account.email && <span className="text-[11px] text-fg-muted truncate">{account.email}</span>}
        </Link>
        <Badge variant="neutral">{status}</Badge>
        {account.mt5Login != null && <span className="text-xs text-fg-muted font-mono">MT5 · {account.mt5Login}</span>}
        <div className="ml-auto">
          <Button type="button" size="sm" variant={status === "PendingKyc" ? "accent" : "ghost"} disabled={busy} onClick={onPrimaryAction}>
            {busy ? "Working…" : STATUS_ACTION_LABEL[status]}
          </Button>
        </div>
      </div>

      {expanded && status === "KycApproved" && (
        <div className="flex flex-col sm:flex-row gap-2.5 mt-3.5 pt-3.5 border-t border-line">
          <Input placeholder="Full legal name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="flex-1" />
          <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1" />
          <Button type="button" size="sm" variant="accent" disabled={provisionMt5.isPending} onClick={onProvisionSubmit}>
            {provisionMt5.isPending ? "Provisioning…" : "Provision"}
          </Button>
        </div>
      )}

      {expanded && status === "Provisioned" && (
        <div className="flex flex-col sm:flex-row gap-2.5 mt-3.5 pt-3.5 border-t border-line">
          <Input placeholder="Deposit amount" numeric type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} className="flex-1" />
          <Button type="button" size="sm" variant="accent" disabled={activate.isPending} onClick={onActivateSubmit}>
            {activate.isPending ? "Activating…" : "Confirm deposit"}
          </Button>
        </div>
      )}
    </Card>
  );
}
