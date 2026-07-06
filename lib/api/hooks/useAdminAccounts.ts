"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";
import { adminAccountQueryKey } from "./useAdminCompensation";

export const onboardingQueueQueryKey = ["admin", "accounts", "queue", "onboarding"] as const;
export const adminAccountActivityQueryKey = (accountId: string) =>
  ["admin", "accounts", accountId, "activity"] as const;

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
