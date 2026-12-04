import { type ButtonHTMLAttributes, forwardRef, type HTMLAttributes } from "react";
import { cn } from "../cn";

export type CardTone = "default" | "highlighted" | "muted";

const tones: Record<CardTone, string> = {
  default: "border-outline-variant bg-surface",
  /** «Зараз актуально» — світлий контур (DUE NOW, вибрана система). */
  highlighted: "border-on-surface bg-surface",
  /** Неактивне / ще не відкрите. */
  muted: "border-outline-variant border-dashed bg-transparent",
};

export const cardBase = "rounded-lg border p-4";

export const Card = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> & { tone?: CardTone }
>(function Card({ tone = "default", className, ...rest }, ref) {
  return <div ref={ref} className={cn(cardBase, tones[tone], className)} {...rest} />;
});

/** Картка-кнопка (уся площа клікабельна). */
export const CardButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { tone?: CardTone }
>(function CardButton({ tone = "default", className, type = "button", ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        cardBase,
        tones[tone],
        "block w-full text-left transition-state hover:bg-surface-high",
        className,
      )}
      {...rest}
    />
  );
});
