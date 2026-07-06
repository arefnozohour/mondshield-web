"use client";

import { useState } from "react";
import { useAccount } from "@/lib/api/hooks/useAccount";
import { useRequestWithdrawal, useMyWithdrawals } from "@/lib/api/hooks/useWithdrawals";
import { STAGE_CONFIG } from "@/lib/stages/stageConfig";
import type { StageLevel } from "@/lib/api/domainTypes";
import { previewWithdrawal } from "@/lib/calc/previewOnly";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { decimalFade, fmtMoney } from "@/lib/format";

export default function WithdrawPage() {
  const { data: account, isLoading: accountLoading } = useAccount();
  const { data: withdrawals } = useMyWithdrawals();
  const requestWithdrawal = useRequestWithdrawal();
  const { notify } = useToast();
  const [amountInput, setAmountInput] = useState("");
  const [confirmed, setConfirmed] = useState<NonNullable<typeof requestWithdrawal.data>>();

  if (accountLoading || !account) {
    return <Skeleton height={320} className="rounded-lg" />;
  }

  if (account.status !== "Active" || !account.currentStage) {
    return (
      <Alert
        variant="info"
        title="Withdrawals open once your account is active"
        description="Finish onboarding to start trading under coverage before you can withdraw profit."
      />
    );
  }

  const stage = account.currentStage as StageLevel;
  const config = STAGE_CONFIG[stage];
  const availableProfit = account.composition?.profit ?? 0;
  const rawAmount = parseFloat(amountInput) || 0;
  const preview = previewWithdrawal(rawAmount, availableProfit, config.brokerSharePercent);
  const availD = decimalFade(availableProfit);
  const valid = preview.gross > 0;

  const pendingWithdrawal = withdrawals?.find((w) => w.status === "Requested");

  if (confirmed) {
    return (
      <div className="max-w-[560px] mx-auto flex flex-col gap-[18px]">
        <Card>
          <Alert
            variant="success"
            title="Withdrawal requested"
            description="An admin will execute this in the MT5 terminal. You'll see it move to completed in your history once it's processed."
          />
          <div className="mt-[18px] rounded-md border border-line overflow-hidden">
            <div className="px-4">
              <Row label="Gross withdrawal" value={fmtMoney(confirmed.requestedAmount ?? 0)} />
              <Row
                label={`Broker share`}
                value={`-${fmtMoney(confirmed.brokerShareAmount ?? 0)}`}
                muted
              />
              <Row label="Net to you" value={fmtMoney(confirmed.netToTrader ?? 0)} bold last />
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full mt-[18px]"
            onClick={() => {
              setConfirmed(undefined);
              setAmountInput("");
            }}
          >
            Request another withdrawal
          </Button>
        </Card>
      </div>
    );
  }

  const onSubmit = () => {
    if (!valid) return;
    requestWithdrawal.mutate(
      { requestedAmount: preview.gross },
      {
        onSuccess: (data) => {
          notify("Withdrawal requested", "success");
          setConfirmed(data);
        },
        onError: () => notify("Couldn't submit the withdrawal request", "danger"),
      }
    );
  };

  return (
    <div className="max-w-[560px] mx-auto flex flex-col gap-[18px]">
      <Card>
        <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">Withdrawable profit</span>
        <div className="font-mono font-bold text-[32px] text-fg mt-2 tabular-nums">
          {availD.whole}
          <span className="text-fg-muted font-semibold">{availD.cents}</span>
        </div>
        <p className="text-xs text-fg-muted mt-1.5">
          Capital and compensation are not withdrawable as profit. Broker share applies to profit only.
        </p>
      </Card>

      {pendingWithdrawal && (
        <Alert
          variant="warn"
          title="You have a withdrawal pending"
          description={`${fmtMoney(pendingWithdrawal.requestedAmount ?? 0)} requested — waiting on admin execution. You can still submit another request.`}
        />
      )}

      <Card>
        <Field>
          <Field.Label htmlFor="amount">Amount to withdraw</Field.Label>
          <Field.Control>
            <span className="absolute left-3.5 font-mono text-lg text-fg-muted">$</span>
            <Input
              id="amount"
              inputMode="decimal"
              numeric
              className="pl-7"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value.replace(/[^0-9.]/g, ""))}
              placeholder="0.00"
            />
          </Field.Control>
        </Field>

        <div className="flex gap-2 mt-3">
          {[
            { label: "25%", pct: 0.25 },
            { label: "50%", pct: 0.5 },
            { label: "Max", pct: 1 },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setAmountInput(String(Math.round(availableProfit * p.pct)))}
              className="flex-1 h-9 rounded-pill border border-line text-fg-soft text-[12.5px] font-medium hover:bg-bg-muted"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-md border border-line overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-bg-muted">
            <span className="font-mono text-[10.5px] tracking-[.12em] uppercase text-fg-muted">
              Live profit-share preview
            </span>
            <span className="font-mono text-[11px] text-fg-soft">
              {config.name} · {config.brokerSharePercent}%
            </span>
          </div>
          <div className="px-4">
            <Row label="Gross withdrawal" value={fmtMoney(preview.gross)} />
            <Row label={`Broker share (${config.brokerSharePercent}%)`} value={`-${fmtMoney(preview.brokerShare)}`} bear />
            <Row label="Net to you" value={fmtMoney(preview.net)} bold last />
          </div>
        </div>

        {preview.capped && (
          <p className="text-xs text-warn mt-3">Capped at your withdrawable profit.</p>
        )}

        <Button
          type="button"
          variant="accent"
          className="w-full mt-[18px]"
          disabled={!valid || requestWithdrawal.isPending}
          onClick={onSubmit}
        >
          {requestWithdrawal.isPending ? "Requesting…" : valid ? "Request withdrawal" : "Enter an amount"}
        </Button>
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  bear,
  bold,
  last,
}: {
  label: string;
  value: string;
  muted?: boolean;
  bear?: boolean;
  bold?: boolean;
  last?: boolean;
}) {
  return (
    <div className={`flex justify-between items-center py-2.5 text-[13px] ${last ? "" : "border-b border-line"}`}>
      <span className={bold ? "font-semibold text-fg" : "text-fg-soft"}>{label}</span>
      <span
        className={`font-mono tabular-nums ${bold ? "font-bold text-lg text-fg" : "font-semibold"} ${
          bear ? "text-bear" : muted ? "text-fg-muted" : bold ? "" : "text-fg"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
