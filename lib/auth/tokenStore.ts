// Client-side token storage (plan §4): access token in memory only (cleared on tab close,
// minimizing XSS persistence window), refresh token in localStorage (so a page reload doesn't
// force re-login). This is an ACCEPTED XSS TRADEOFF for this build — a compromised page could
// read the refresh token from localStorage. Revisit if this app ever needs a stronger threat
// model (e.g. httpOnly cookies via a Route Handler proxy).
//
// Deliberately NOT React state: the fetch middleware in generated/client.ts reads/writes this
// outside of any component render, so it has to be plain module state. AuthProvider mirrors the
// "is there a token" fact into React state for components that need to re-render on auth change.

import { REFRESH_TOKEN_STORAGE_KEY } from "./constants";

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
}

export function setTokens(next: { accessToken: string; refreshToken: string }): void {
  accessToken = next.accessToken;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, next.refreshToken);
  }
}

export function clearTokens(): void {
  accessToken = null;
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  }
}

export function hasRefreshToken(): boolean {
  return getRefreshToken() !== null;
}
