"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";
import { useAuth } from "@/components/auth/AuthProvider";

export const accountQueryKey = ["account", "me"] as const;
export const myActivityQueryKey = ["account", "me", "activity"] as const;
export const myMt5QueryKey = ["account", "me", "mt5"] as const;

export function useAccount(options?: { pollWhilePending?: boolean }) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: accountQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/accounts/me");
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
    staleTime: 15_000,
    // Onboarding status changes on an admin's action elsewhere — poll while waiting so the
    // trader sees KYC approval / provisioning / activation land without a manual refresh.
    refetchInterval: options?.pollWhilePending
      ? (query) => (query.state.data?.status === "Active" ? false : 8000)
      : false,
  });
}

/** The caller's own MT5 trading-account credentials — login, server, and generated main +
 * investor passwords (GET /api/accounts/me/mt5). Sensitive; only fetched when explicitly needed. */
export function useMyMt5(options?: { enabled?: boolean }) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: myMt5QueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/accounts/me/mt5");
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated && (options?.enabled ?? true),
    staleTime: 60_000,
  });
}

/** The caller's unified activity feed — deposits, compensation, profit, commission, withdrawals,
 * and stage changes, newest first (GET /api/accounts/me/activity). */
export function useMyActivity() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: myActivityQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/accounts/me/activity");
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
  });
}
