import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "accent" | "ghost" | "danger" | "link";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

// design-system.md §8. hover:-translate-y-px is the brand signature lift — kept verbatim.
const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill font-medium " +
  "transition-[transform,background,color,border] disabled:opacity-50 disabled:pointer-events-none " +
  "focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2";

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-12 px-5 text-[15px]",
  lg: "h-14 px-7 text-base",
};

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-fg text-bg hover:-translate-y-px hover:brightness-125",
  accent: "bg-accent text-white hover:-translate-y-px hover:bg-accent-ink",
  ghost: "bg-transparent text-fg border border-line-strong hover:bg-bg-muted",
  danger: "bg-danger text-white hover:-translate-y-px",
  link: "text-fg-soft hover:text-fg underline-offset-4 hover:underline h-auto px-0",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", className = "", ...props }, ref) => (
    <button
      ref={ref}
      className={`${base} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    />
  )
);
Button.displayName = "Button";
