"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";

export const withdrawalListQueryKey = ["withdrawals", "mine"] as const;

export function useMyWithdrawals() {
  return useQuery({
    queryKey: withdrawalListQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/withdrawals");
      if (error) throw error;
      return data;
    },
  });
}

export function useRequestWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { requestedAmount: number }) => {
      const { data, error } = await apiClient.POST("/api/withdrawals", { body });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: withdrawalListQueryKey });
    },
  });
}
