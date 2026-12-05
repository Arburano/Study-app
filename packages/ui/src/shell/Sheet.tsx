import { type ReactNode, useEffect } from "react";
import { Drawer } from "vaul";
import { cn } from "../cn";
import { useLayoutClass } from "../layout/LayoutProvider";
import { IconButton } from "../primitives/Button";
import { MetaLabel } from "../primitives/Text";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** Короткий опис для скрінрідера (і видимий підзаголовок). */
  description?: ReactNode;
  closeLabel: string;
  children: ReactNode;
  /**
   * `modal: false` — без затемнення і без блокування фону (інспектор поверх відео,
   * щоб плеєр лишався видимим і керованим).
   */
  modal?: boolean;
  /**
   * Висота bottom sheet на телефоні: `tall` — до 85% екрана; `half` — до 40%, щоб над
   * шторкою лишались відео, контроли й субтитри (інспектор слова).
   */
  size?: "tall" | "half";
}

/**
 * Тимчасова панель: bottom sheet на телефоні вертикально, side sheet в інших режимах.
 * На expanded екрани зазвичай кладуть такий вміст у `tertiary`-колонку, а Sheet лишають для другорядного.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  children,
  modal = true,
  size = "tall",
}: SheetProps) {
  const layout = useLayoutClass();
  const bottom = layout === "compact";

  // Немодальна шторка, відкрита ззовні (`open` змінився не жестом): Radix ставить на body
  // pointer-events: none, а vaul знімає його лише для власних відкриттів — фон (субтитри,
  // контроли плеєра) переставав реагувати на дотик.
  useEffect(() => {
    if (!open || modal) return;
    const frame = requestAnimationFrame(() => {
      document.body.style.pointerEvents = "auto";
    });
    return () => cancelAnimationFrame(frame);
  }, [open, modal]);

  return (
    <Drawer.Root
      open={open}
      onOpenChange={onOpenChange}
      direction={bottom ? "bottom" : "right"}
      modal={modal}
    >
      <Drawer.Portal>
        {modal && <Drawer.Overlay className="fixed inset-0 z-40 bg-scrim" />}
        <Drawer.Content
          className={cn(
            "fixed z-50 flex flex-col border-outline-variant bg-surface text-on-surface outline-none",
            bottom
              ? cn(
                  "inset-x-0 bottom-0 rounded-t-xl border-t pb-safe",
                  size === "half" ? "max-h-[40dvh]" : "max-h-[85dvh]",
                )
              : "inset-y-0 right-0 w-[min(var(--inspector-w),90vw)] border-l pt-safe pr-safe",
          )}
        >
          {bottom && <Drawer.Handle className="mt-3 bg-surface-highest!" />}
          <div className="flex items-start gap-3 px-4 pt-4 pb-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Drawer.Title className="t-title-lg">{title}</Drawer.Title>
              {description ? (
                <Drawer.Description asChild>
                  <MetaLabel>{description}</MetaLabel>
                </Drawer.Description>
              ) : (
                <Drawer.Description className="sr-only">{title}</Drawer.Description>
              )}
            </div>
            <IconButton icon="close" label={closeLabel} onClick={() => onOpenChange(false)} />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
