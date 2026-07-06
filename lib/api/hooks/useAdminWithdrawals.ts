"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";

export const pendingWithdrawalsQueryKey = ["admin", "withdrawals", "queue", "pending"] as const;

export function usePendingWithdrawals() {
  return useQuery({
    queryKey: pendingWithdrawalsQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/withdrawals/queue/pending");
      if (error) throw error;
      return data;
    },
  });
}

export function useCompleteWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (withdrawalId: string) => {
      const { error } = await apiClient.POST("/api/admin/withdrawals/{withdrawalId}/complete", {
        params: { path: { withdrawalId } },
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pendingWithdrawalsQueryKey });
    },
  });
}
