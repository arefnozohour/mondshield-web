"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";
import { adminAccountQueryKey } from "./useAdminCompensation";

export const onboardingQueueQueryKey = ["admin", "accounts", "queue", "onboarding"] as const;
export const adminAccountActivityQueryKey = (accountId: string) =>
  ["admin", "accounts", accountId, "activity"] as const;
export const adminAccountMt5QueryKey = (accountId: string) =>
  ["admin", "accounts", accountId, "mt5"] as const;

export function useOnboardingQueue() {
  return useQuery({
    queryKey: onboardingQueueQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/accounts/queue/onboarding");
      if (error) throw error;
      return data;
    },
  });
}

/** Any account's unified activity feed (GET /api/admin/accounts/{id}/activity). */
export function useAdminAccountActivity(accountId: string | undefined) {
  return useQuery({
    queryKey: adminAccountActivityQueryKey(accountId ?? ""),
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/accounts/{accountId}/activity", {
        params: { path: { accountId: accountId! } },
      });
      if (error) throw error;
      return data;
    },
    enabled: !!accountId,
  });
}

/** A trader's provisioned MT5 credentials — login, server, main + investor passwords
 * (GET /api/admin/accounts/{id}/mt5). Sensitive; only fetched on explicit reveal. */
export function useAdminAccountMt5(accountId: string | undefined, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: adminAccountMt5QueryKey(accountId ?? ""),
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/accounts/{accountId}/mt5", {
        params: { path: { accountId: accountId! } },
      });
      if (error) throw error;
      return data;
    },
    enabled: !!accountId && (options?.enabled ?? true),
    staleTime: 60_000,
  });
}

function useInvalidateAccounts(accountId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: onboardingQueueQueryKey });
    queryClient.invalidateQueries({ queryKey: adminAccountQueryKey(accountId) });
  };
}

export function useApproveKyc(accountId: string) {
  const invalidate = useInvalidateAccounts(accountId);
  return useMutation({
    mutationFn: async () => {
      const { error } = await apiClient.POST("/api/admin/accounts/{accountId}/approve-kyc", {
        params: { path: { accountId } },
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useProvisionMt5(accountId: string) {
  const invalidate = useInvalidateAccounts(accountId);
  return useMutation({
    mutationFn: async (body: { fullName: string; email: string }) => {
      const { data, error } = await apiClient.POST("/api/admin/accounts/{accountId}/provision-mt5", {
        params: { path: { accountId } },
        body,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });
}

export function useActivateAccount(accountId: string) {
  const invalidate = useInvalidateAccounts(accountId);
  return useMutation({
    mutationFn: async (depositAmount: number) => {
      const { error } = await apiClient.POST("/api/admin/accounts/{accountId}/activate", {
        params: { path: { accountId } },
        body: { depositAmount },
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/** Force an immediate MT5 reconciliation for one account — pulls trade history, books profit +
 * commission, refreshes the MT5 balance (POST /api/admin/accounts/{id}/reconcile-mt5). */
export function useReconcileMt5(accountId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await apiClient.POST("/api/admin/accounts/{accountId}/reconcile-mt5", {
        params: { path: { accountId } },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAccountQueryKey(accountId) });
      queryClient.invalidateQueries({ queryKey: adminAccountActivityQueryKey(accountId) });
    },
  });
}

/** Advance an active account one stage up the ladder (admin confirms the profit target was met). */
export function useLevelUp(accountId: string) {
  const invalidate = useInvalidateAccounts(accountId);
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await apiClient.POST("/api/admin/accounts/{accountId}/level-up", {
        params: { path: { accountId } },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });
}
