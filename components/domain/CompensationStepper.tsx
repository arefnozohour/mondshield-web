import { Check } from "lucide-react";
import { fmtDate, fmtMoney } from "@/lib/format";
import type { components } from "@/lib/api/generated/schema";

type CompensationRequestResponse = components["schemas"]["CompensationRequestResponse"];

const STEP_ORDER = ["Submitted", "UnderReview", "Approved", "Paid"] as const;

function stepIndex(status: string | null | undefined): number {
  if (status === "Rejected") return -1;
  const i = STEP_ORDER.indexOf(status as (typeof STEP_ORDER)[number]);
  return i === -1 ? 0 : i;
}

export function CompensationStepper({ request }: { request: CompensationRequestResponse }) {
  const curIndex = stepIndex(request.status);

  const steps = [
    { title: "Submitted", sub: request.submittedAtUtc ? `Received ${fmtDate(request.submittedAtUtc)}` : "" },
    { title: "Under review", sub: "Compliance is verifying the cycle loss" },
    {
      title: "Approved",
      sub: request.scheduledPayoutDateUtc
        ? `Coverage confirmed at ${fmtMoney(request.cappedAmount ?? 0)} · payout ${fmtDate(request.scheduledPayoutDateUtc)}`
        : "Coverage confirmed, payout date pending",
    },
    {
      title: "Paid",
      sub: request.paidAtUtc ? `${fmtMoney(request.cappedAmount ?? 0)} credited ${fmtDate(request.paidAtUtc)}` : "Batch window 27th–28th",
    },
  ];

  return (
    <div className="flex flex-col">
      {steps.map((step, i) => {
        const done = i < curIndex || (i === curIndex && request.status === "Paid");
        const current = i === curIndex && request.status !== "Paid";
        const isLast = i === steps.length - 1;

        return (
          <div key={step.title} className="flex gap-3.5">
            <div className="flex flex-col items-center">
              <span
                className={`size-6 rounded-pill grid place-items-center flex-shrink-0
                  ${done ? "bg-accent" : current ? "border-2 border-accent bg-bg" : "border-2 border-line bg-bg"}`}
              >
                {done && <Check className="size-3 text-white" strokeWidth={3} />}
              </span>
              {!isLast && <span className={`w-px flex-1 ${done ? "bg-accent" : "bg-line"}`} />}
            </div>
            <div className="pb-[18px]">
              <div className={`text-sm font-medium ${done || current ? "text-fg" : "text-fg-muted"}`}>{step.title}</div>
              <div className="text-xs text-fg-muted mt-0.5">{step.sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
