import { forwardRef } from "react";
import { Check } from "lucide-react";
import type { InputHTMLAttributes } from "react";

// design-system.md §9.4. A custom-styled checkbox (native input hidden, visible box driven by
// :checked via peer classes) so the checkmark icon can be design-system tokens, not the browser
// default control.
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = "", id, ...props }, ref) => {
    const checkboxId = id ?? props.name;
    return (
      <label htmlFor={checkboxId} className={`inline-flex items-center gap-2 cursor-pointer ${className}`}>
        <span className="relative inline-flex size-4 flex-shrink-0">
          <input ref={ref} type="checkbox" id={checkboxId} className="peer sr-only" {...props} />
          <span
            className="size-4 rounded-sm border border-line-strong bg-bg-elev
              peer-checked:bg-accent peer-checked:border-accent
              peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent peer-focus-visible:outline-offset-2
              peer-disabled:opacity-50 transition-colors"
          />
          <Check
            className="absolute inset-0 m-auto size-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none"
            strokeWidth={3}
          />
        </span>
        {label && <span className="text-[15px]">{label}</span>}
      </label>
    );
  }
);
Checkbox.displayName = "Checkbox";
