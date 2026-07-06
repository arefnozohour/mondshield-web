"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import { StageBadge } from "@/components/domain/StageBadge";
import type { StageLevel } from "@/lib/api/domainTypes";

// Trader identity for admin views: the account's owner (name + email) joined on server-side,
// with a copyable full account id underneath. Falls back to a shortened id when the identity
// join hasn't loaded yet.
function initialsOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "—";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function TraderIdentityCard({
  accountId,
  fullName,
  email,
  stage,
  mt5Login,
}: {
  accountId: string;
  fullName?: string | null;
  email?: string | null;
  stage: StageLevel | null | undefined;
  mt5Login?: number | null;
}) {
  const [copied, setCopied] = useState(false);
  const shortId = accountId.slice(0, 8).toUpperCase();
  const displayName = fullName?.trim() || shortId;

  const onCopy = () => {
    navigator.clipboard.writeText(accountId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Card>
      <div className="flex items-center gap-3.5">
        <div className="size-11 rounded-pill bg-accent-soft text-accent-ink grid place-items-center flex-shrink-0 font-display font-semibold text-sm">
          {fullName ? initialsOf(fullName) : shortId.slice(0, 2)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-display text-base font-semibold text-fg truncate">{displayName}</div>
          <div className="flex items-center gap-2 text-xs text-fg-muted">
            {email && <span className="truncate">{email}</span>}
            {email && <span className="opacity-40">·</span>}
            <span className="font-mono whitespace-nowrap">{shortId}</span>
            <IconButton aria-label="Copy full account ID" onClick={onCopy} className="size-5">
              {copied ? <Check className="size-3 text-success" /> : <Copy className="size-3" />}
            </IconButton>
          </div>
          <div className="text-xs text-fg-muted font-mono mt-0.5">
            {mt5Login != null ? `MT5 · ${mt5Login}` : "MT5 not provisioned"}
          </div>
        </div>
        {stage && <StageBadge stage={stage} />}
      </div>
    </Card>
  );
}
