"use client";

import { useMyMt5 } from "@/lib/api/hooks/useAccount";
import { Mt5CredentialsCard } from "@/components/domain/Mt5CredentialsCard";

export default function Mt5Page() {
  const { data, isLoading } = useMyMt5();

  return (
    <div className="flex flex-col gap-3 max-w-2xl">
      <div>
        <h2 className="font-display text-base font-semibold text-fg">MT5 account</h2>
        <p className="text-[13px] text-fg-muted mt-0.5">
          The trading account we provisioned for you. Use these credentials to sign into the MT5
          terminal — you never set them yourself, so this is where to find them. Keep them private.
        </p>
      </div>
      <Mt5CredentialsCard data={data} isLoading={isLoading} />
    </div>
  );
}
