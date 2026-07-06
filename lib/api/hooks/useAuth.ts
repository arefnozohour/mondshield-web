"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/generated/client";
import { setTokens, clearTokens, hasRefreshToken } from "@/lib/auth/tokenStore";

export const meQueryKey = ["auth", "me"] as const;

export function useMe() {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/api/Auth/me");
      if (error) throw error;
      return data;
    },
    enabled: hasRefreshToken(),
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { email: string; password: string }) => {
      const { data, error } = await apiClient.POST("/api/Auth/login", { body });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      setTokens({ accessToken: data.accessToken!, refreshToken: data.refreshToken! });
      // Seed the `me` cache straight from the auth result instead of invalidating and letting
      // it refetch. invalidateQueries only schedules an async refetch — it doesn't flip
      // isFetching synchronously — so on the very next render (when router.push mounts a guarded
      // route) AuthProvider can still see data=undefined, isFetching=false, and a STALE
      // isError=true from a prior failed /me. That reads as "not loading + not authed" and
      // RequireAuth bounces the just-logged-in user back to /login. setQueryData makes the query
      // success synchronously (data present, error cleared) so the guard passes with no race.
      queryClient.setQueryData(meQueryKey, {
        userId: data.userId,
        email: data.email,
        isAdmin: data.roles?.includes("Admin") ?? false,
      });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { email: string; password: string; fullName: string }) => {
      const { data, error } = await apiClient.POST("/api/Auth/register", { body });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      setTokens({ accessToken: data.accessToken!, refreshToken: data.refreshToken! });
      // Seed the `me` cache synchronously — see the note in useLogin for why invalidateQueries
      // alone lets RequireAuth bounce a freshly-authenticated user back to /login.
      queryClient.setQueryData(meQueryKey, {
        userId: data.userId,
        email: data.email,
        isAdmin: data.roles?.includes("Admin") ?? false,
      });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.POST("/api/Auth/logout");
    },
    onSettled: () => {
      clearTokens();
      queryClient.clear();
    },
  });
}
