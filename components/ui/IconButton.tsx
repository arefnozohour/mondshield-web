import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className = "", ...props }, ref) => (
    <button
      ref={ref}
      className={
        "inline-flex items-center justify-center size-9 rounded-full text-fg-muted " +
        "hover:bg-bg-muted hover:text-fg transition-colors " +
        "focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 " +
        className
      }
      {...props}
    />
  )
);
IconButton.displayName = "IconButton";
