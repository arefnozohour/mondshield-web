// design-system.md §9.5 — for booleans where state is immediate (no RTL mirroring per §1).
export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  "aria-label"?: string;
}

export function Switch({ checked, onChange, disabled, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-10 items-center rounded-pill transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
        ${checked ? "bg-accent" : "bg-line"}`}
      {...props}
    >
      <span
        className={`inline-block size-5 rounded-full bg-white shadow-sm transition-transform
          ${checked ? "translate-x-4" : "translate-x-0.5"}`}
      />
    </button>
  );
}
