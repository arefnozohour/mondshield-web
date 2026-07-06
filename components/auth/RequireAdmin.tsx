"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

/** Layer on top of RequireAuth in the (admin) layout — assumes auth is already resolved. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.replace("/dashboard");
    }
  }, [isLoading, isAdmin, router]);

  if (isLoading || !isAdmin) {
    return (
      <div className="flex-1 grid place-items-center min-h-screen">
        <span className="text-fg-muted text-sm">Loading…</span>
      </div>
    );
  }

  return <>{children}</>;
}
