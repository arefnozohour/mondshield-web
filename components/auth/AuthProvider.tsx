"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useMe } from "@/lib/api/hooks/useAuth";
import { hasRefreshToken } from "@/lib/auth/tokenStore";

interface AuthContextValue {
  userId: string | null;
  email: string | null;
  fullName: string | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isError, isFetching } = useMe();

  const value: AuthContextValue = {
    userId: data?.userId ?? null,
    email: data?.email ?? null,
    fullName: data?.fullName ?? null,
    isAdmin: data?.isAdmin ?? false,
    isAuthenticated: !isError && !!data?.userId,
    // Derived from data/isFetching, not react-query's isLoading: right after login, setTokens()
    // flips hasRefreshToken() true and the query goes enabled, but its fetch only starts in a
    // passive effect, and a child route's RequireAuth effect can run before that (child effects
    // fire before parent effects) — so "no data yet" alone must count as loading even before
    // isFetching flips true. It must ALSO count as loading once isFetching does flip true, even
    // if isError is still true from a stale previous failure (e.g. a revoked session retried
    // after a fresh login): react-query keeps the old error around until the new fetch resolves,
    // so gating on "!isError" alone would read this retry-in-flight state as "not authenticated"
    // and bounce back to /login before the retry ever completes.
    isLoading: hasRefreshToken() && !data && (isFetching || !isError),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
