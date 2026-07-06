import type { ButtonHTMLAttributes } from "react";

// design-system.md §10.4 — filter/tag chip. Same shape as Badge but larger and bordered.
export interface PillProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function Pill({ active, className = "", ...props }: PillProps) {
  return (
    <button
      type="button"
      className={`px-3.5 py-1 rounded-pill text-sm border transition-colors
        ${active ? "border-accent bg-accent-soft text-accent-ink" : "border-line text-fg-soft hover:bg-bg-muted"}
        ${className}`}
      {...props}
    />
  );
}
