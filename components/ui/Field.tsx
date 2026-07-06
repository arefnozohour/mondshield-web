import type { LabelHTMLAttributes, HTMLAttributes, ReactNode } from "react";

// design-system.md §9.1 — every form control routes through this compound component.
// "Be uncompromising about this. Do not let raw <input> slip through."

function FieldRoot({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex flex-col gap-1.5 ${className}`}>{children}</div>;
}

function FieldLabel({
  required,
  children,
  className = "",
  ...props
}: LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  return (
    <label className={`text-[12.5px] font-medium text-fg ${className}`} {...props}>
      {children}
      {required && <span className="text-danger ml-0.5">*</span>}
    </label>
  );
}

function FieldHint({ children, className = "" }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-xs text-fg-muted ${className}`}>{children}</p>;
}

function FieldControl({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`relative flex items-center ${className}`}>{children}</div>;
}

function FieldSuffix({ children, className = "" }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={`absolute right-3.5 text-sm text-fg-muted pointer-events-none ${className}`}>
      {children}
    </span>
  );
}

function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <p className="text-sm text-danger">{children}</p>;
}

export const Field = Object.assign(FieldRoot, {
  Label: FieldLabel,
  Hint: FieldHint,
  Control: FieldControl,
  Suffix: FieldSuffix,
  Error: FieldError,
});
