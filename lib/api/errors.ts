import type { components } from "@/lib/api/generated/schema";

type ErrorResponse = components["schemas"]["ErrorResponse"];

/**
 * Pull a human-readable message out of a thrown API error. On a 400 the backend returns
 * `{ errors: string[] }` (openapi-fetch surfaces that parsed body as the thrown value), so join
 * those; otherwise fall back to the caller's message. Used to feed the existing danger toast.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  const errors = (error as ErrorResponse | null)?.errors;
  if (Array.isArray(errors) && errors.length > 0) {
    return errors.filter(Boolean).join(" · ");
  }
  return fallback;
}
