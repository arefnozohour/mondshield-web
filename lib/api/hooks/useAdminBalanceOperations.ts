"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";
import { adminAccountActivityQueryKey } from "./useAdminAccounts";
import { adminAccountQueryKey } from "./useAdminCompensation";
import type { components } from "@/lib/api/generated/schema";

type BalanceOperationBucket = components["schemas"]["BalanceOperationBucket"];

export const pendingBalanceOperationsQueryKey = ["admin", "mt5", "balance-operations", "pending"] as const;

/** External MT5 deposits/withdrawals the reconciler captured that still need a human decision. */
export function usePendingBalanceOperations() {
  return useQuery({
    queryKey: pendingBalanceOperationsQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/mt5/balance-operations/pending");
      if (error) throw error;
      return data;
    },
  });
}

// Resolving an op changes the pending queue and (since a classify books money into a bucket) the
// owning account's balance + activity feed — refresh all three. accountId lets us target the
// account-scoped queries; it's optional so the caller can omit it if the account view isn't open.
function useInvalidateAfterResolve() {
  const queryClient = useQueryClient();
  return (accountId?: string) => {
    queryClient.invalidateQueries({ queryKey: pendingBalanceOperationsQueryKey });
    if (accountId) {
      queryClient.invalidateQueries({ queryKey: adminAccountActivityQueryKey(accountId) });
      queryClient.invalidateQueries({ queryKey: adminAccountQueryKey(accountId) });
    }
  };
}

/** Classify an incoming (positive) op into a balance bucket. Rejected server-side for negative ops. */
export function useClassifyBalanceOperation() {
  const invalidate = useInvalidateAfterResolve();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      accountId?: string;
      bucket: BalanceOperationBucket;
      note?: string;
    }) => {
      const { error } = await apiClient.POST("/api/admin/mt5/balance-operations/{id}/classify", {
        params: { path: { id: vars.id } },
        body: { bucket: vars.bucket, note: vars.note ?? null },
      });
      if (error) throw error;
    },
    onSuccess: (_data, vars) => invalidate(vars.accountId),
  });
}

/** Ignore an op — for withdrawals (negative) and non-coverage movements. */
export function useIgnoreBalanceOperation() {
  const invalidate = useInvalidateAfterResolve();
  return useMutation({
    mutationFn: async (vars: { id: string; accountId?: string; note?: string }) => {
      const { error } = await apiClient.POST("/api/admin/mt5/balance-operations/{id}/ignore", {
        params: { path: { id: vars.id } },
        body: { note: vars.note ?? null },
      });
      if (error) throw error;
    },
    onSuccess: (_data, vars) => invalidate(vars.accountId),
  });
}
