import type { HTMLAttributes } from "react";

// design-system.md §10.1. Borders for structure, never combined with a shadow.
type CardDensity = "compact" | "default" | "spacious";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  density?: CardDensity;
}

const densityPadding: Record<CardDensity, string> = {
  compact: "p-4",
  default: "p-6",
  spacious: "p-8",
};

export function Card({ density = "default", className = "", ...props }: CardProps) {
  return (
    <div
      className={`bg-bg-elev border border-line rounded-lg ${densityPadding[density]} ${className}`}
      {...props}
    />
  );
}
