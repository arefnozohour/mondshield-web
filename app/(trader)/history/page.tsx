"use client";

import { useMyActivity } from "@/lib/api/hooks/useAccount";
import { ActivityFeed } from "@/components/domain/ActivityFeed";
import { Skeleton } from "@/components/ui/Skeleton";

export default function HistoryPage() {
  const { data: activity, isLoading } = useMyActivity();

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h2 className="font-display text-base font-semibold text-fg">Account activity</h2>
        <p className="text-[13px] text-fg-muted mt-0.5">
          Every deposit, compensation, withdrawal, and stage change on your account, newest first.
          In-flight requests show their live status on the Compensation and Withdraw pages.
        </p>
      </div>
      {isLoading ? (
        <Skeleton height={220} className="rounded-lg" />
      ) : (
        <ActivityFeed entries={activity ?? []} />
      )}
    </div>
  );
}
