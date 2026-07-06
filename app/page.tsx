"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";

export default function RootPage() {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    } else {
      router.replace(isAdmin ? "/admin" : "/dashboard");
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  return (
    <div className="flex-1 grid place-items-center min-h-screen">
      <span className="text-fg-muted text-sm">Loading…</span>
    </div>
  );
}
