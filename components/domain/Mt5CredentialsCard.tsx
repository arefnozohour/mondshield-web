"use client";

import { useState } from "react";
import { Copy, Check, Eye, EyeOff, KeyRound, Server, Hash, ShieldAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import { Skeleton } from "@/components/ui/Skeleton";

export interface Mt5Credentials {
  mt5Login?: number | null;
  server?: string | null;
  mainPassword?: string | null;
  investorPassword?: string | null;
  isProvisioned?: boolean;
}

// The trader never chose these — our system generated them at provisioning. This card is the one
// place they (and admins) can retrieve the login + passwords needed to sign into the MT5 terminal.
export function Mt5CredentialsCard({
  data,
  isLoading,
  title = "MT5 trading account",
}: {
  data?: Mt5Credentials;
  isLoading?: boolean;
  title?: string;
}) {
  if (isLoading) {
    return (
      <Card>
        <Eyebrow title={title} />
        <div className="flex flex-col gap-2.5 mt-4">
          <Skeleton height={44} className="rounded-md" />
          <Skeleton height={44} className="rounded-md" />
          <Skeleton height={44} className="rounded-md" />
        </div>
      </Card>
    );
  }

  if (!data || !data.isProvisioned || data.mt5Login == null) {
    return (
      <Card>
        <Eyebrow title={title} />
        <div className="flex items-start gap-3 mt-4 p-3.5 rounded-md bg-bg-muted">
          <ShieldAlert className="size-[18px] text-fg-muted flex-shrink-0 mt-0.5" strokeWidth={1.9} />
          <p className="text-sm text-fg-soft leading-relaxed">
            No MT5 account is provisioned yet. Once provisioning completes, the login and
            passwords for the MT5 terminal will appear here.
          </p>
        </div>
      </Card>
    );
  }

  const hasPasswords = !!(data.mainPassword || data.investorPassword);

  return (
    <Card>
      <Eyebrow title={title} />

      <div className="flex flex-col mt-3.5">
        <PlainRow icon={Hash} label="Login" value={String(data.mt5Login)} mono />
        <PlainRow
          icon={Server}
          label="Server"
          value={data.server?.trim() ? data.server : "Not configured"}
          muted={!data.server?.trim()}
          mono
        />
        <SecretRow icon={KeyRound} label="Main password" value={data.mainPassword} />
        <SecretRow icon={Eye} label="Investor password (read-only)" value={data.investorPassword} />
      </div>

      <p className="text-[11.5px] text-fg-muted leading-relaxed mt-3.5">
        {hasPasswords
          ? "Use the login, server, and main password to sign into the MT5 terminal. The investor password grants read-only access. Keep these private."
          : "Passwords aren't available for this account — it was likely provisioned before credentials were being stored. Reprovisioning would capture them."}
      </p>
    </Card>
  );
}

function Eyebrow({ title }: { title: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[.16em] uppercase text-fg-muted">
      <Server className="size-3.5" strokeWidth={2} />
      {title}
    </span>
  );
}

function PlainRow({
  icon: Icon,
  label,
  value,
  mono,
  muted,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  mono?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-t border-line">
      <Icon className="size-4 text-fg-muted flex-shrink-0" strokeWidth={1.9} />
      <span className="font-mono text-[10.5px] tracking-[.1em] uppercase text-fg-soft w-[150px] flex-shrink-0">
        {label}
      </span>
      <span
        className={`flex-1 min-w-0 truncate text-sm ${mono ? "font-mono" : ""} ${muted ? "text-fg-muted italic" : "text-fg"}`}
      >
        {value}
      </span>
      {!muted && <CopyButton value={value} label={label} />}
    </div>
  );
}

function SecretRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value?: string | null }) {
  const [shown, setShown] = useState(false);

  return (
    <div className="flex items-center gap-3 py-2.5 border-t border-line">
      <Icon className="size-4 text-fg-muted flex-shrink-0" strokeWidth={1.9} />
      <span className="font-mono text-[10.5px] tracking-[.1em] uppercase text-fg-soft w-[150px] flex-shrink-0">
        {label}
      </span>
      <span className="flex-1 min-w-0 truncate font-mono text-sm text-fg tracking-wide">
        {!value ? <span className="text-fg-muted tracking-normal">unavailable</span> : shown ? value : "•".repeat(12)}
      </span>
      {value && (
        <>
          <IconButton
            aria-label={shown ? `Hide ${label}` : `Show ${label}`}
            onClick={() => setShown((s) => !s)}
            className="size-8"
          >
            {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </IconButton>
          <CopyButton value={value} label={label} />
        </>
      )}
    </div>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const onCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <IconButton aria-label={`Copy ${label}`} onClick={onCopy} className="size-8">
      {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
    </IconButton>
  );
}
