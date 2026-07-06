"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAccount } from "@/lib/api/hooks/useAccount";
import { useMyCompensationRequests, useSubmitCompensation } from "@/lib/api/hooks/useCompensation";
import { STAGE_CONFIG, downTransitionTarget } from "@/lib/stages/stageConfig";
import type { StageLevel } from "@/lib/api/domainTypes";
import { previewCompensationCoverage } from "@/lib/calc/previewOnly";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { CompensationStepper } from "@/components/domain/CompensationStepper";
import { useToast } from "@/components/ui/ToastProvider";
import { fmtMoney } from "@/lib/format";

const schema = z.object({
  totalTradingLoss: z.number({ error: "Enter a number" }).positive("Must be greater than 0"),
  commissionPaid: z.number({ error: "Enter a number" }).min(0, "Cannot be negative"),
});
type FormValues = z.infer<typeof schema>;

export default function CompensationPage() {
  const { data: account, isLoading: accountLoading } = useAccount();
  const { data: requests, isLoading: requestsLoading } = useMyCompensationRequests();
  const submit = useSubmitCompensation();
  const { notify } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: { totalTradingLoss: 0, commissionPaid: 0 },
  });

  const loss = watch("totalTradingLoss") || 0;
  const commission = watch("commissionPaid") || 0;

  if (accountLoading || requestsLoading || !account) {
    return <Skeleton height={320} className="rounded-lg" />;
  }

  if (account.status !== "Active" || !account.currentStage) {
    return (
      <Alert
        variant="info"
        title="Compensation opens once your account is active"
        description="Finish onboarding to start trading under coverage before you can claim a loss."
      />
    );
  }

  const stage = account.currentStage as StageLevel;
  const config = STAGE_CONFIG[stage];
  const dropTarget = downTransitionTarget(stage);
  const existing = requests?.find((r) => r.stageAtRequest === stage);

  if (existing?.status === "Rejected") {
    return (
      <div className="max-w-[680px] mx-auto flex flex-col gap-[18px]">
        <Card>
          <Alert
            variant="danger"
            title="Request declined"
            description="This cycle's loss did not meet eligibility. No stage change was applied. Contact support for the full breakdown."
          />
        </Card>
      </div>
    );
  }

  if (existing) {
    return (
      <div className="max-w-[680px] mx-auto flex flex-col gap-[18px]">
        <Card>
          <span className="font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">
            Request status
          </span>
          <div className="mt-[18px]">
            <CompensationStepper request={existing} />
          </div>
        </Card>
      </div>
    );
  }

  const estimatedCoverage = previewCompensationCoverage(loss, commission, config.coveragePercent);

  const onSubmit = handleSubmit((values) => {
    submit.mutate(
      { totalTradingLoss: values.totalTradingLoss, commissionPaid: values.commissionPaid },
      {
        onSuccess: () => notify("Compensation request submitted", "success"),
        onError: () => notify("Couldn't submit your request — check the amounts and try again", "danger"),
      }
    );
  });

  return (
    <div className="max-w-[680px] mx-auto flex flex-col gap-[18px]">
      <Alert
        variant="info"
        title="Claiming compensation drops your stage"
        description={
          <>
            Approving a claim moves your account from <strong className="text-fg">{config.name}</strong> to{" "}
            <strong className="text-fg">{dropTarget === "Exit" ? "program exit" : STAGE_CONFIG[dropTarget as StageLevel].name}</strong>.
            Payouts are issued on the 27th–28th of the month.
          </>
        }
      />

      <Card>
        <h2 className="font-display text-lg font-semibold text-fg mb-1">Compensation breakdown</h2>
        <p className="text-[13px] text-fg-muted mb-[18px]">
          Enter this cycle&apos;s verified trading loss. Commission is excluded from coverage.
        </p>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Field>
            <Field.Label htmlFor="totalTradingLoss">Total trading loss</Field.Label>
            <Input
              id="totalTradingLoss"
              type="number"
              step="0.01"
              min="0"
              numeric
              invalid={!!errors.totalTradingLoss}
              {...register("totalTradingLoss", { valueAsNumber: true })}
            />
            <Field.Error>{errors.totalTradingLoss?.message}</Field.Error>
          </Field>

          <Field>
            <Field.Label htmlFor="commissionPaid">Commission paid (excluded)</Field.Label>
            <Input
              id="commissionPaid"
              type="number"
              step="0.01"
              min="0"
              numeric
              invalid={!!errors.commissionPaid}
              {...register("commissionPaid", { valueAsNumber: true })}
            />
            <Field.Error>{errors.commissionPaid?.message}</Field.Error>
          </Field>

          <div className="rounded-md border border-line overflow-hidden mt-1">
            <div className="flex items-center justify-between px-4 py-2.5 bg-bg-muted">
              <span className="font-mono text-[10.5px] tracking-[.12em] uppercase text-fg-muted">
                Estimated coverage
              </span>
              <span className="font-mono text-[11px] text-fg-soft">
                {config.name} · {config.coveragePercent}%
              </span>
            </div>
            <div className="px-4">
              <div className="flex justify-between py-2.5 border-b border-line text-[13px]">
                <span className="text-fg-soft">Trading loss</span>
                <span className="font-mono font-semibold text-fg tabular-nums">{fmtMoney(loss)}</span>
              </div>
              <div className="flex justify-between py-2.5 border-b border-line text-[13px]">
                <span className="text-fg-muted">Commission (excluded)</span>
                <span className="font-mono font-medium text-fg-muted tabular-nums">-{fmtMoney(commission)}</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-[13px] font-semibold text-fg">Estimated payout</span>
                <span className="font-mono font-bold text-lg text-fg tabular-nums">{fmtMoney(estimatedCoverage)}</span>
              </div>
            </div>
          </div>

          <Button type="submit" variant="accent" className="w-full mt-1" disabled={!isValid || submit.isPending}>
            {submit.isPending ? "Submitting…" : "Submit compensation request"}
          </Button>
          <p className="text-center text-[11.5px] text-fg-muted -mt-2">
            By submitting you accept the stage drop on approval. Subject to your lifetime compensation cap.
          </p>
        </form>
      </Card>
    </div>
  );
}
