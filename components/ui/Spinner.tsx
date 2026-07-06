// The mond-spin keyframe (tokens.css) — used for the upload-in-progress icon state.
export interface SpinnerProps {
  size?: number;
  className?: string;
}

export function Spinner({ size = 16, className = "" }: SpinnerProps) {
  return (
    <span
      className={`inline-block rounded-full border-2 border-white/40 border-t-white flex-shrink-0 ${className}`}
      style={{ width: size, height: size, animation: "mond-spin .7s linear infinite" }}
      role="status"
      aria-label="Loading"
    />
  );
}
