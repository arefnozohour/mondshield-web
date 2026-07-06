"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLogout } from "@/lib/api/hooks/useAuth";
import { useAccount } from "@/lib/api/hooks/useAccount";
import { decimalFade } from "@/lib/format";

const PAGE_META: Record<string, { root: string; leaf: string; title: string }> = {
  "/dashboard": { root: "Trader", leaf: "Dashboard", title: "Dashboard" },
  "/compensation": { root: "Trader", leaf: "Compensation", title: "Claim compensation" },
  "/withdraw": { root: "Trader", leaf: "Withdraw", title: "Withdraw profit" },
  "/history": { root: "Trader", leaf: "History", title: "History" },
  "/onboarding": { root: "Trader", leaf: "Onboarding", title: "Onboarding" },
  "/admin": { root: "Admin", leaf: "Worklist", title: "Worklist" },
  "/admin/compensation": { root: "Admin", leaf: "Review", title: "Compensation review" },
  "/admin/accounts": { root: "Admin", leaf: "Account", title: "Account detail" },
};

function resolvePageMeta(pathname: string) {
  if (PAGE_META[pathname]) return PAGE_META[pathname];
  const prefix = Object.keys(PAGE_META)
    .filter((p) => pathname.startsWith(`${p}/`))
    .sort((a, b) => b.length - a.length)[0];
  return prefix ? PAGE_META[prefix] : { root: "MondShield", leaf: "", title: "" };
}

export function TopBar({ variant }: { variant: "trader" | "admin" }) {
  const pathname = usePathname();
  const router = useRouter();
  const { email, fullName } = useAuth();
  const logout = useLogout();
  const { data: account } = useAccount();
  const [menuOpen, setMenuOpen] = useState(false);

  const meta = resolvePageMeta(pathname);
  const initials = (fullName?.trim() || email || "?")
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const balance = account?.composition?.total !== undefined ? decimalFade(account.composition.total) : null;

  const onLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => router.replace("/login"),
    });
  };

  return (
    <header className="sticky top-0 z-10 flex items-center gap-3.5 px-[18px] py-3.5 lg:px-7 lg:py-4 bg-bg/88 backdrop-blur border-b border-line">
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="flex items-center gap-1.5 text-[11.5px] text-fg-muted whitespace-nowrap">
          <span>{meta.root}</span>
          <span className="opacity-50">/</span>
          <span className="text-fg-soft">{meta.leaf}</span>
        </div>
        <h1 className="font-display font-semibold text-[19px] lg:text-[21px] tracking-tight text-fg truncate">
          {meta.title}
        </h1>
      </div>

      <div className="ml-auto flex items-center gap-3">
        {variant === "trader" && balance && (
          <div className="hidden sm:flex flex-col items-end leading-tight pr-3 border-r border-line">
            <span className="text-[10px] font-mono tracking-[.12em] uppercase text-fg-muted">Balance</span>
            <span className="font-mono font-semibold text-[14px] text-fg tabular-nums">
              {balance.whole}
              <span className="text-fg-muted">{balance.cents}</span>
            </span>
          </div>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="size-[34px] rounded-pill bg-accent-soft text-accent-ink grid place-items-center font-semibold text-[12.5px] font-display"
          >
            {initials}
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-[calc(100%+8px)] z-20 w-52 rounded-xl border border-line bg-bg-elev shadow-lg py-1.5">
                <div className="px-3.5 py-2 border-b border-line">
                  <span className="block text-[12.5px] text-fg font-medium truncate">{fullName?.trim() || "—"}</span>
                  {email && <span className="block text-[11px] text-fg-muted truncate">{email}</span>}
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={logout.isPending}
                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-[13px] text-fg-soft hover:bg-bg-muted hover:text-fg"
                >
                  <LogOut className="size-4" strokeWidth={1.8} />
                  {logout.isPending ? "Signing out…" : "Sign out"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
