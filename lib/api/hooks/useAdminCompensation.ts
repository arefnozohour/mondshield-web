"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";

export const reviewQueueQueryKey = ["admin", "compensation-requests", "queue", "review"] as const;
export const dueForPayoutQueryKey = ["admin", "compensation-requests", "queue", "due-for-payout"] as const;
export const inFlightQueryKey = ["admin", "compensation-requests", "queue", "in-flight"] as const;
export const capTrackersQueryKey = ["admin", "compensation-requests", "cap-trackers"] as const;
export const compensationRequestQueryKey = (id: string) => ["admin", "compensation-requests", id] as const;
export const adminAccountQueryKey = (accountId: string) => ["admin", "accounts", accountId] as const;

export function useReviewQueue() {
  return useQuery({
    queryKey: reviewQueueQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/compensation-requests/queue/review");
      if (error) throw error;
      return data;
    },
  });
}

/** Approved requests scheduled for the next 27th–28th payout batch. */
export function useDueForPayout() {
  return useQuery({
    queryKey: dueForPayoutQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/compensation-requests/queue/due-for-payout");
      if (error) throw error;
      return data;
    },
  });
}

/** Manually trigger the monthly payout job (normally Hangfire runs it on the 27th/28th). */
export function useRunPayoutJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await apiClient.POST("/api/admin/compensation-requests/run-payout-job");
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dueForPayoutQueryKey });
      queryClient.invalidateQueries({ queryKey: reviewQueueQueryKey });
      queryClient.invalidateQueries({ queryKey: inFlightQueryKey });
      queryClient.invalidateQueries({ queryKey: capTrackersQueryKey });
    },
  });
}

/**
 * Requests stuck in `Paying` — claimed by a payout run that then died before confirming `Paid`.
 * The MT5 credit may or may not have landed; each needs manual reconciliation.
 */
export function useInFlightPayouts() {
  return useQuery({
    queryKey: inFlightQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/compensation-requests/queue/in-flight");
      if (error) throw error;
      return data;
    },
  });
}

function useInvalidateAfterReconcile() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: inFlightQueryKey });
    queryClient.invalidateQueries({ queryKey: dueForPayoutQueryKey });
    queryClient.invalidateQueries({ queryKey: capTrackersQueryKey });
  };
}

/**
 * Reconcile a stuck `Paying` request after verifying in MT5 that its credit LANDED: completes the
 * payout (ledger, down-transition, cap, `Paid`) without re-crediting MT5.
 */
export function useConfirmStuckPayout() {
  const invalidate = useInvalidateAfterReconcile();
  return useMutation({
    mutationFn: async (requestId: string) => {
      const { error } = await apiClient.POST(
        "/api/admin/compensation-requests/{requestId}/reconcile/confirm-paid",
        { params: { path: { requestId } } }
      );
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/**
 * Reconcile a stuck `Paying` request after verifying in MT5 that its credit did NOT land: reverts it
 * to `Approved` so the next payout run credits it cleanly.
 */
export function useResetStuckPayout() {
  const invalidate = useInvalidateAfterReconcile();
  return useMutation({
    mutationFn: async (requestId: string) => {
      const { error } = await apiClient.POST(
        "/api/admin/compensation-requests/{requestId}/reconcile/reset-approved",
        { params: { path: { requestId } } }
      );
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useCompensationRequestById(requestId: string) {
  return useQuery({
    queryKey: compensationRequestQueryKey(requestId),
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/compensation-requests/{requestId}", {
        params: { path: { requestId } },
      });
      if (error) throw error;
      return data;
    },
    enabled: !!requestId,
  });
}

export function useAdminAccount(accountId: string | undefined) {
  return useQuery({
    queryKey: adminAccountQueryKey(accountId ?? ""),
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/accounts/{accountId}", {
        params: { path: { accountId: accountId! } },
      });
      if (error) throw error;
      return data;
    },
    enabled: !!accountId,
  });
}

export function useCapTrackers() {
  return useQuery({
    queryKey: capTrackersQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/admin/compensation-requests/cap-trackers");
      if (error) throw error;
      return data;
    },
  });
}

function useInvalidateAfterDecision(requestId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: compensationRequestQueryKey(requestId) });
    queryClient.invalidateQueries({ queryKey: reviewQueueQueryKey });
    queryClient.invalidateQueries({ queryKey: capTrackersQueryKey });
  };
}

export function useStartReview(requestId: string) {
  const invalidate = useInvalidateAfterDecision(requestId);
  return useMutation({
    mutationFn: async () => {
      const { error } = await apiClient.POST("/api/admin/compensation-requests/{requestId}/start-review", {
        params: { path: { requestId } },
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useApproveCompensation(requestId: string) {
  const invalidate = useInvalidateAfterDecision(requestId);
  return useMutation({
    mutationFn: async (reviewerNote?: string) => {
      const { error } = await apiClient.POST("/api/admin/compensation-requests/{requestId}/approve", {
        params: { path: { requestId } },
        body: { reviewerNote: reviewerNote ?? null },
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useRejectCompensation(requestId: string) {
  const invalidate = useInvalidateAfterDecision(requestId);
  return useMutation({
    mutationFn: async (reviewerNote?: string) => {
      const { error } = await apiClient.POST("/api/admin/compensation-requests/{requestId}/reject", {
        params: { path: { requestId } },
        body: { reviewerNote: reviewerNote ?? null },
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}
