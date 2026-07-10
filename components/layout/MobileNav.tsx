"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, ShieldCheck, Wallet, Clock, Rocket, Inbox, Server } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  href: string;
  short: string;
  icon: LucideIcon;
}

const TRADER_NAV: NavItem[] = [
  { href: "/dashboard", short: "Home", icon: LayoutGrid },
  { href: "/compensation", short: "Claim", icon: ShieldCheck },
  { href: "/withdraw", short: "Withdraw", icon: Wallet },
  { href: "/mt5", short: "MT5", icon: Server },
  { href: "/history", short: "History", icon: Clock },
  { href: "/onboarding", short: "Setup", icon: Rocket },
];

const ADMIN_NAV: NavItem[] = [{ href: "/admin", short: "Queues", icon: Inbox }];

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNav({ variant }: { variant: "trader" | "admin" }) {
  const pathname = usePathname();
  const navItems = variant === "trader" ? TRADER_NAV : ADMIN_NAV;

  return (
    <nav className="lg:hidden sticky bottom-0 flex bg-bg-elev border-t border-line px-1.5 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))]">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex-1 flex flex-col items-center gap-0.5 py-1.5 px-0.5 ${active ? "text-accent" : "text-fg-muted"}`}
          >
            <Icon className="size-[21px]" strokeWidth={1.8} />
            <span className="text-[10px] font-medium">{item.short}</span>
          </Link>
        );
      })}
    </nav>
  );
}
