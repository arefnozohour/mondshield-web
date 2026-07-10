"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, ShieldCheck, Wallet, Clock, Rocket, Inbox, Server } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
}

const TRADER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/compensation", label: "Compensation", icon: ShieldCheck },
  { href: "/withdraw", label: "Withdraw profit", icon: Wallet },
  { href: "/mt5", label: "MT5 account", icon: Server },
  { href: "/history", label: "History", icon: Clock },
  { href: "/onboarding", label: "Onboarding", icon: Rocket },
];

const ADMIN_NAV: NavItem[] = [{ href: "/admin", label: "Worklist", icon: Inbox }];

export interface SidebarProps {
  variant: "trader" | "admin";
  worklistCount?: number;
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({ variant, worklistCount }: SidebarProps) {
  const pathname = usePathname();
  const { email, fullName, isAdmin } = useAuth();

  const navSrc = variant === "trader" ? TRADER_NAV : ADMIN_NAV;
  const navItems = navSrc.map((n) => (variant === "admin" && n.href === "/admin" ? { ...n, count: worklistCount } : n));

  const displayName = fullName?.trim() || email || "—";
  const initials = (fullName?.trim() || email || "?")
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="hidden lg:flex sticky top-0 self-start h-screen w-[248px] flex-shrink-0 bg-bg-elev border-r border-line flex-col p-3.5">
      <div className="flex items-center gap-2.5 px-2 pb-[18px] pt-1.5">
        <div className="size-[30px] rounded-[8px] bg-accent grid place-items-center text-white font-bold font-display text-[17px]">
          M
        </div>
        <div className="flex flex-col leading-[1.15]">
          <span className="text-fg font-semibold text-[15px] font-display">MondShield</span>
          <span className="text-fg-muted text-[10px] font-mono tracking-[.1em] uppercase">
            {variant === "admin" ? "Admin panel" : "Trader panel"}
          </span>
        </div>
      </div>

      <div className="font-mono text-[10px] tracking-[.16em] uppercase text-fg-muted px-2.5 pt-2 pb-1.5">
        {variant === "admin" ? "Operations" : "Account"}
      </div>

      <nav className="flex flex-col gap-0.5">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-[10px] text-[13.5px] transition-colors
                ${active ? "bg-bg-muted text-fg font-semibold" : "text-fg-soft font-medium hover:bg-bg-muted hover:text-fg"}`}
            >
              <span
                className={`absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-pill ${active ? "bg-accent" : "bg-transparent"}`}
              />
              <Icon className="size-[18px] flex-shrink-0" strokeWidth={1.8} />
              <span className="flex-1 text-left">{item.label}</span>
              {!!item.count && (
                <span className="min-w-5 h-[19px] px-1.5 rounded-pill bg-accent-soft text-accent-ink text-[11px] font-bold font-mono grid place-items-center">
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 p-2.5 rounded-xl border border-line">
        <div className="size-8 rounded-pill bg-accent-soft text-accent-ink grid place-items-center font-semibold text-xs font-display">
          {initials}
        </div>
        <div className="flex flex-col leading-tight min-w-0">
          <span className="text-fg text-[12.5px] font-medium whitespace-nowrap overflow-hidden text-ellipsis">
            {displayName}
          </span>
          <span className="text-fg-muted text-[10.5px] font-mono">{isAdmin ? "Admin" : "Trader"}</span>
        </div>
      </div>
    </aside>
  );
}
