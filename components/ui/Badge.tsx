import type { HTMLAttributes } from "react";

// design-system.md §10.3.
type BadgeVariant = "neutral" | "bull" | "bear" | "info" | "warn" | "accent";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  neutral: "bg-bg-muted text-fg-soft",
  bull: "bg-success-soft text-success",
  bear: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  warn: "bg-warn-soft text-warn",
  accent: "bg-accent-soft text-accent-ink",
};

export function Badge({ variant = "neutral", className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-xs font-medium ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}
