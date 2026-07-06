// Pending/live status indicator — the mond-pulse keyframe (defined in tokens.css) used
// throughout the prototype for "under review"/"setting up"/"reviewing" chips.
export interface PulseDotProps {
  color?: string;
  className?: string;
}

export function PulseDot({ color = "var(--accent)", className = "" }: PulseDotProps) {
  return (
    <span
      className={`inline-block size-1.5 rounded-full flex-shrink-0 ${className}`}
      style={{ background: color, animation: "mond-pulse 1.6s ease-in-out infinite" }}
    />
  );
}
