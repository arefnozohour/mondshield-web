"use client";

import { use } from "react";
import {
  useCompensationRequestById,
  useAdminAccount,
  useCapTrackers,
  useStartReview,
  useApproveCompensation,
  useRejectCompensation,
} from "@/lib/api/hooks/useAdminCompensation";
import { STAGE_CONFIG, downTransitionTarget, LIFETIME_COMPENSATION_CAP } from "@/lib/stages/stageConfig";
import type { StageLevel } from "@/lib/api/domainTypes";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TraderIdentityCard } from "@/components/domain/TraderIdentityCard";
import { useToast } from "@/components/ui/ToastProvider";
import { fmtMoney, fmtDate } from "@/lib/format";

export default function AdminCompensationReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: request, isLoading: requestLoading } = useCompensationRequestById(id);
  const { data: account } = useAdminAccount(request?.accountId);
  const { data: capTrackers } = useCapTrackers();
  const startReview = useStartReview(id);
  const approve = useApproveCompensation(id);
  const reject = useRejectCompensation(id);
  const { notify } = useToast();

  if (requestLoading || !request) {
    return <Skeleton height={400} className="rounded-lg" />;
  }

  const stage = request.stageAtRequest as StageLevel;
  const config = STAGE_CONFIG[stage];
  const dropTarget = downTransitionTarget(stage);
  const eligibleLoss = (request.lossAtRequest ?? 0) - (request.commissionExcluded ?? 0);
  const tracker = capTrackers?.find((t) => t.userId === account?.userId);
  const capUsed = tracker?.lifetimeCompensationPaid ?? 0;
  const capRemaining = tracker?.remainingCap ?? LIFETIME_COMPENSATION_CAP - capUsed;
  const capPct = LIFETIME_COMPENSATION_CAP ? (capUsed / LIFETIME_COMPENSATION_CAP) * 100 : 0;

  const onStartReview = () => {
    startReview.mutate(undefined, {
      onSuccess: () => notify("Review started", "success"),
      onError: () => notify("Couldn't start review", "danger"),
    });
  };
  const onApprove = () => {
    approve.mutate(undefined, {
      onSuccess: () => notify("Payout approved", "success"),
      onError: () => notify("Couldn't approve this request", "danger"),
    });
  };
  const onReject = () => {
    reject.mutate(undefined, {
      onSuccess: () => notify("Request rejected", "success"),
      onError: () => notify("Couldn't reject this request", "danger"),
    });
  };

  const reviewRows = [
    { label: "Cycle loss", value: `-${fmtMoney(request.lossAtRequest ?? 0)}`, tone: "bear", weight: "font-semibold", size: "text-sm" },
    {
      label: "Commission",
      hint: "Excluded from coverage",
      value: `-${fmtMoney(request.commissionExcluded ?? 0)}`,
      tone: "muted",
      weight: "font-medium",
      size: "text-[13px]",
    },
    { label: "Eligible loss", value: fmtMoney(eligibleLoss), tone: "fg", weight: "font-semibold", size: "text-sm" },
    {
      label: "Coverage rate",
      hint: config.name,
      value: `${config.coveragePercent}%`,
      tone: "fg",
      weight: "font-semibold",
      size: "text-sm",
    },
    { label: "Payout", value: fmtMoney(request.cappedAmount ?? 0), tone: "fg", weight: "font-bold", size: "text-lg" },
  ];

  return (
    <div className="flex flex-col gap-[18px]">
      <Breadcrumbs items={[{ label: "Worklist", href: "/admin" }, { label: "Compensation review" }]} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px] items-start">
        <div className="flex flex-col gap-[18px]">
          <TraderIdentityCard
            accountId={request.accountId!}
            fullName={account?.fullName}
            email={account?.email}
            stage={stage}
            mt5Login={account?.mt5Login}
          />

          <Card>
            <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">
              Coverage calculation
            </span>
            <div className="flex flex-col mt-3.5">
              {reviewRows.map((row, i) => (
                <div
                  key={row.label}
                  className={`flex items-center justify-between py-3 ${
                    i === reviewRows.length - 1 ? "border-t-2 border-line mt-1" : "border-b border-line"
                  }`}
                >
                  <div className="flex flex-col">
                    <span className={`text-[13px] ${row.tone === "muted" ? "text-fg-muted" : "text-fg-soft"}`}>
                      {row.label}
                    </span>
                    {row.hint && <span className="text-[11px] text-fg-muted">{row.hint}</span>}
                  </div>
                  <span
                    className={`font-mono tabular-nums ${row.weight} ${row.size} ${
                      row.tone === "bear" ? "text-bear" : row.tone === "muted" ? "text-fg-muted" : "text-fg"
                    }`}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-[18px]">
          <Card>
            <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">
              Lifetime compensation cap
            </span>
            <div className="flex items-baseline gap-2 mt-3 mb-1.5">
              <span className="font-mono font-bold text-2xl text-fg tabular-nums">{fmtMoney(capUsed)}</span>
              <span className="text-[13px] text-fg-muted">of {fmtMoney(LIFETIME_COMPENSATION_CAP)} used</span>
            </div>
            <div className="h-2.5 rounded-pill bg-bg-deep overflow-hidden">
              <div className="h-full bg-accent rounded-pill" style={{ width: `${Math.min(100, capPct)}%` }} />
            </div>
            <div className="flex justify-between mt-2.5 text-xs">
              <span className="text-fg-muted">Remaining</span>
              <span className="font-mono font-semibold text-success tabular-nums">{fmtMoney(capRemaining)}</span>
            </div>
            <div className="flex justify-between mt-1.5 text-xs">
              <span className="text-fg-muted">This payout</span>
              <span className="font-mono font-semibold text-fg tabular-nums">{fmtMoney(request.cappedAmount ?? 0)}</span>
            </div>
          </Card>

          <Card>
            {request.status === "Submitted" && (
              <>
                <p className="text-[13px] text-fg-soft mb-3.5">
                  This request hasn&apos;t entered review yet. Starting review locks it in for a
                  decision.
                </p>
                <Button
                  type="button"
                  variant="accent"
                  className="w-full"
                  disabled={startReview.isPending}
                  onClick={onStartReview}
                >
                  {startReview.isPending ? "Starting…" : "Start review"}
                </Button>
              </>
            )}

            {request.status === "UnderReview" && (
              <>
                <p className="text-[13px] text-fg-soft mb-3.5">
                  Approving issues <strong className="text-fg">{fmtMoney(request.cappedAmount ?? 0)}</strong> on
                  the next 27th–28th payout batch and drops the account{" "}
                  <strong className="text-fg">
                    {config.name} → {dropTarget === "Exit" ? "program exit" : STAGE_CONFIG[dropTarget as StageLevel].name}
                  </strong>
                  .
                </p>
                <div className="flex flex-col gap-2.5">
                  <Button
                    type="button"
                    variant="accent"
                    disabled={approve.isPending || reject.isPending}
                    onClick={onApprove}
                  >
                    {approve.isPending ? "Approving…" : `Approve payout ${fmtMoney(request.cappedAmount ?? 0)}`}
                  </Button>
                  <button
                    type="button"
                    disabled={approve.isPending || reject.isPending}
                    onClick={onReject}
                    className="h-12 rounded-pill border border-danger text-danger text-[15px] font-medium
                      hover:bg-danger-soft transition-colors disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {reject.isPending ? "Rejecting…" : "Reject request"}
                  </button>
                </div>
              </>
            )}

            {request.status === "Approved" && (
              <Alert
                variant="success"
                title="Payout approved"
                description={
                  request.scheduledPayoutDateUtc
                    ? `${fmtMoney(request.cappedAmount ?? 0)} scheduled for ${fmtDate(request.scheduledPayoutDateUtc)}. Account moves to ${STAGE_CONFIG[dropTarget as StageLevel]?.name ?? "program exit"} once paid.`
                    : "Approved — payout date pending."
                }
              />
            )}

            {request.status === "Paid" && (
              <Alert
                variant="success"
                title="Payout paid"
                description={`${fmtMoney(request.cappedAmount ?? 0)} credited${request.paidAtUtc ? ` on ${fmtDate(request.paidAtUtc)}` : ""}.`}
              />
            )}

            {request.status === "Rejected" && (
              <Alert variant="danger" title="Request rejected" description="No payout was issued for this request." />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
