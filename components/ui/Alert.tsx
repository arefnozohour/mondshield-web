import type { ReactNode } from "react";
import { Info, TriangleAlert, CircleX, CircleCheck, X } from "lucide-react";

// design-system.md §13.1.
type AlertVariant = "info" | "warn" | "danger" | "success";

export interface AlertProps {
  variant?: AlertVariant;
  title: string;
  description?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const variantConfig: Record<AlertVariant, { bg: string; fg: string; Icon: typeof Info }> = {
  info: { bg: "bg-info-soft", fg: "text-info", Icon: Info },
  warn: { bg: "bg-warn-soft", fg: "text-warn", Icon: TriangleAlert },
  danger: { bg: "bg-danger-soft", fg: "text-danger", Icon: CircleX },
  success: { bg: "bg-success-soft", fg: "text-success", Icon: CircleCheck },
};

export function Alert({ variant = "info", title, description, onDismiss, className = "" }: AlertProps) {
  const { bg, fg, Icon } = variantConfig[variant];
  return (
    <div className={`flex items-start gap-3 p-4 rounded-md ${bg} ${fg} ${className}`}>
      <Icon className="size-5 mt-0.5 flex-shrink-0" strokeWidth={2} />
      <div className="flex-1 min-w-0">
        <p className="font-medium">{title}</p>
        {description && <p className="text-fg-soft text-sm mt-1">{description}</p>}
      </div>
      {onDismiss && (
        <button aria-label="Dismiss" onClick={onDismiss} className="flex-shrink-0">
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
