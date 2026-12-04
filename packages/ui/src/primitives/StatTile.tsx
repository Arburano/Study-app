import type { ReactNode } from "react";
import { cn } from "../cn";
import { MetaLabel } from "./Text";

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  caption?: ReactNode;
  /** Компактний варіант (телефон): менше число, без підпису. */
  dense?: boolean;
  className?: string;
}

export function StatTile({ label, value, caption, dense, className }: StatTileProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-lg border border-outline-variant bg-surface",
        dense ? "p-3" : "p-4",
        className,
      )}
    >
      <MetaLabel className="truncate">{label}</MetaLabel>
      <span className={cn("tabular-nums lining-nums", dense ? "t-title-lg" : "t-headline-lg")}>
        {value}
      </span>
      {caption && !dense && <MetaLabel className="normal-case">{caption}</MetaLabel>}
    </div>
  );
}
