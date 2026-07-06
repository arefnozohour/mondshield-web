// design-system.md §13.7 — shapes should match the final content's shape at each call site.
export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  className?: string;
}

export function Skeleton({ width = "100%", height = 18, className = "" }: SkeletonProps) {
  return (
    <span
      className={`block rounded-md bg-line animate-pulse ${className}`}
      style={{ width, height, animationDuration: "1.6s" }}
    />
  );
}
