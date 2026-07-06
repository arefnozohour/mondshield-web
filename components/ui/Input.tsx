import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  /** Right-aligned mono numerals — money/amount fields (design-system.md §9.2). */
  numeric?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ invalid, numeric, className = "", ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={
        "block w-full h-11 px-3.5 text-[15px] bg-bg-elev text-fg placeholder:text-fg-muted " +
        "border border-line rounded-md transition-colors hover:border-line-strong " +
        "focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-glow " +
        "disabled:bg-bg-muted disabled:text-fg-muted disabled:cursor-not-allowed " +
        (invalid ? "border-danger ring-2 ring-danger/20 " : "") +
        (numeric ? "font-mono tabular-nums text-right " : "") +
        className
      }
      {...props}
    />
  )
);
Input.displayName = "Input";
