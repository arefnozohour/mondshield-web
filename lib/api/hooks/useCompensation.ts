"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";

export const compensationListQueryKey = ["compensation-requests", "mine"] as const;

export function useMyCompensationRequests() {
  return useQuery({
    queryKey: compensationListQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/compensation-requests");
      if (error) throw error;
      return data;
    },
  });
}

export function useSubmitCompensation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { totalTradingLoss: number; commissionPaid: number }) => {
      const { data, error } = await apiClient.POST("/api/compensation-requests", { body });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: compensationListQueryKey });
    },
  });
}
