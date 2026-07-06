"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldCheck, UserCheck, Rocket, TrendingUp } from "lucide-react";
import { useAccount } from "@/lib/api/hooks/useAccount";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import type { AccountStatus } from "@/lib/api/domainTypes";

const PHASES: { key: AccountStatus; label: string; icon: typeof Check }[] = [
  { key: "PendingKyc", label: "KYC review", icon: UserCheck },
  { key: "KycApproved", label: "MT5 setup", icon: ShieldCheck },
  { key: "Provisioned", label: "Fund account", icon: Rocket },
  { key: "Active", label: "Live", icon: TrendingUp },
];

function phaseIndex(status: AccountStatus | string | null | undefined): number {
  const i = PHASES.findIndex((p) => p.key === status);
  return i === -1 ? 0 : i;
}

export default function OnboardingPage() {
  const router = useRouter();
  const { data: account, isLoading } = useAccount({ pollWhilePending: true });

  useEffect(() => {
    if (account?.status === "Active") {
      router.replace("/dashboard");
    }
  }, [account, router]);

  if (isLoading || !account) {
    return <Skeleton height={360} className="rounded-lg" />;
  }

  if (account.status === "Active") {
    return <Skeleton height={360} className="rounded-lg" />;
  }

  const curIndex = phaseIndex(account.status);

  return (
    <div className="max-w-[600px] mx-auto flex flex-col gap-5">
      <div className="flex items-start pt-1 px-0.5">
        {PHASES.map((phase, i) => {
          const done = i < curIndex;
          const current = i === curIndex;
          const Icon = phase.icon;
          return (
            <div key={phase.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <span
                  className={`size-9 rounded-pill grid place-items-center flex-shrink-0
                    ${done ? "bg-accent text-white" : current ? "border-2 border-accent bg-accent-soft text-accent-ink" : "border-2 border-line bg-bg text-fg-muted"}`}
                >
                  {done ? <Check className="size-4" strokeWidth={3} /> : <Icon className="size-4" strokeWidth={1.9} />}
                </span>
                <div className="flex flex-col items-center gap-0.5">
                  <span className={`text-[11.5px] font-medium ${done || current ? "text-fg" : "text-fg-muted"}`}>
                    {phase.label}
                  </span>
                </div>
              </div>
              {i < PHASES.length - 1 && (
                <span className={`h-px flex-1 mx-2 -mt-5 ${done ? "bg-accent" : "bg-line"}`} />
              )}
            </div>
          );
        })}
      </div>

      <Card>
        <StatusContent status={account.status as AccountStatus} mt5Login={account.mt5Login} />
      </Card>
    </div>
  );
}

function StatusContent({ status, mt5Login }: { status: AccountStatus; mt5Login?: number | null }) {
  switch (status) {
    case "PendingKyc":
      return (
        <>
          <h2 className="font-display text-lg font-semibold text-fg mb-1.5">Application under review</h2>
          <p className="text-sm text-fg-soft leading-relaxed">
            We&apos;ve received your details and an admin is verifying your identity. This step is
            manual — there&apos;s nothing more to submit right now. You&apos;ll move to the next
            step as soon as it&apos;s approved.
          </p>
        </>
      );
    case "KycApproved":
      return (
        <>
          <h2 className="font-display text-lg font-semibold text-fg mb-1.5">Identity verified</h2>
          <p className="text-sm text-fg-soft leading-relaxed">
            Your identity has been approved. We&apos;re now setting up your dedicated MT5 trading
            account — no action is needed from you while this happens.
          </p>
        </>
      );
    case "Provisioned":
      return (
        <>
          <h2 className="font-display text-lg font-semibold text-fg mb-1.5">Your trading account is ready</h2>
          <p className="text-sm text-fg-soft leading-relaxed mb-4">
            Deposit <strong className="text-fg">$2,000</strong> into MT5 login{" "}
            <strong className="font-mono text-fg">{mt5Login ?? "—"}</strong> to activate MondShield
            coverage. This deposit happens outside this app — use the transfer method your broker
            set up for you. Once you&apos;ve sent it, an admin confirms the deposit and your
            coverage goes live.
          </p>
        </>
      );
    default:
      return (
        <>
          <h2 className="font-display text-lg font-semibold text-fg mb-1.5">Program exited</h2>
          <p className="text-sm text-fg-soft leading-relaxed">
            This account has exited the MondShield program following a Revival-stage
            compensation payout. Contact support if you believe this is unexpected.
          </p>
        </>
      );
  }
}
