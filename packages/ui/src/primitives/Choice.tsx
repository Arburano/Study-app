import { useId } from "react";
import { cn } from "../cn";
import { Icon } from "./Icon";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  icon?: string;
}

export interface SegmentedControlProps<T extends string> {
  label: string;
  options: ReadonlyArray<ChoiceOption<T>>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
  /** Розтягнути сегменти на всю ширину. */
  block?: boolean;
}

/** «Перегляд / Shadowing», «Українська / English» — вибір одного з кількох. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  block,
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "inline-flex gap-1 rounded-md border border-outline-variant bg-surface-lowest p-1",
        block && "flex w-full",
        className,
      )}
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          // biome-ignore lint/a11y/useSemanticElements: стилізована радіогрупа, стан через aria-checked
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            name={name}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-8 touch:h-10 items-center justify-center gap-1.5 rounded-sm px-3 t-label-lg transition-state",
              block && "flex-1",
              selected
                ? "bg-surface-high text-on-surface"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {o.icon && <Icon name={o.icon} size={18} filled={selected} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export interface ChipProps {
  label: string;
  selected?: boolean;
  count?: number;
  onClick?: () => void;
}

/** Фільтр-чіп: «НА ВИВЧЕННІ · 38». Вибраний — світлий контур. */
export function Chip({ label, selected, count, onClick }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 touch:h-10 shrink-0 items-center gap-1 rounded-sm border px-3 t-label-sm transition-state",
        selected
          ? "border-on-surface text-on-surface"
          : "border-transparent bg-surface-high text-on-surface-variant hover:text-on-surface",
      )}
    >
      {label}
      {count !== undefined && <span className="tabular-nums">· {count}</span>}
    </button>
  );
}
