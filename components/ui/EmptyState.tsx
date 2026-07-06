import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

// design-system.md §13.6.
export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className = "" }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-16 px-6
        bg-bg-muted rounded-lg border border-dashed border-line ${className}`}
    >
      <div className="size-12 rounded-pill bg-bg-elev grid place-items-center mb-4">
        {icon ?? <Inbox className="size-5 text-fg-muted" strokeWidth={1.8} />}
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {description && <p className="text-fg-muted text-sm mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
