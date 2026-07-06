import { forwardRef } from "react";
import type { SelectHTMLAttributes } from "react";

// design-system.md §9.3 recommends a custom Listbox for anything beyond simple lists — this
// native <select> is the documented exception (see components/ui/Listbox.tsx for the custom
// pattern, reserved for cases needing custom option rendering).
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ invalid, className = "", children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={invalid || undefined}
      className={
        "w-full h-11 px-3 text-[15px] bg-bg-elev text-fg border border-line rounded-md " +
        "outline-none appearance-none transition-colors hover:border-line-strong " +
        "focus:border-accent focus:ring-2 focus:ring-accent-glow " +
        "disabled:bg-bg-muted disabled:text-fg-muted disabled:cursor-not-allowed " +
        (invalid ? "border-danger ring-2 ring-danger/20 " : "") +
        className
      }
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";
