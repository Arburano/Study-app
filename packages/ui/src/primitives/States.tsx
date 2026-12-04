import type { ReactNode } from "react";
import { cn } from "../cn";
import { Icon } from "./Icon";

/** Скелетон — тональна поверхня без спінера. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-surface-high", className)} />
  );
}

export interface EmptyStateProps {
  icon: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed border-outline-variant px-6 py-10 text-center",
        className,
      )}
    >
      <Icon name={icon} size={24} className="text-on-surface-variant" />
      <p className="t-title-md">{title}</p>
      {description && <p className="max-w-sm t-body-md text-on-surface-variant">{description}</p>}
      {action}
    </div>
  );
}
