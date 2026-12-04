import { cn } from "../cn";

export interface ProgressBarProps {
  /** 0…1 */
  value: number;
  label: string;
  className?: string;
}

export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn("h-1 w-full overflow-hidden rounded-full bg-surface-high", className)}
    >
      <div className="h-full rounded-full bg-on-surface" style={{ width: `${pct}%` }} />
    </div>
  );
}
