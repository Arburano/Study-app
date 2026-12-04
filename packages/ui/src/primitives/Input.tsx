import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../cn";
import { Icon } from "./Icon";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { icon, className, ...rest },
  ref,
) {
  return (
    <label
      className={cn(
        "flex h-10 touch:h-11 items-center gap-2 rounded-md border border-outline-variant bg-surface px-3 text-on-surface-variant focus-within:border-outline",
        className,
      )}
    >
      {icon && <Icon name={icon} size={18} />}
      <input
        ref={ref}
        className="min-w-0 flex-1 bg-transparent t-body-md text-on-surface outline-none placeholder:text-on-surface-variant"
        {...rest}
      />
    </label>
  );
});
