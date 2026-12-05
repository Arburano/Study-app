import { Card, cn, IconButton, MetaLabel } from "@study/ui";
import { type KeyboardEvent, type PointerEvent, type ReactNode, useRef } from "react";
import { useT } from "../../shared/i18n";
import { type SubtitlePosition, useSettings } from "../../shared/settings/store";
import { useAutoHide } from "./useAutoHide";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Оверлеї поверх відео на весь екран: верхня панель і контроли (автоприховування через 3 с),
 * субтитри й інспектор. Шар-перехоплювач над відео: клік — пауза/відтворення, рух — показати
 * контроли (над iframe YouTube події миші інакше до нас не доходять).
 *
 * `variant`:
 * - `desktop` — ПК на весь екран: субтитри можна перетягнути (позиція запам'ятовується),
 *   інспектор по центру;
 * - `phone` — телефон горизонтально: субтитри внизу по центру, інспектор — картка справа,
 *   субтитри при цьому зсуваються ліворуч.
 */
export function StageOverlay({
  variant,
  leading,
  title,
  timecode,
  actions,
  subtitle,
  inspector,
  onCloseInspector,
  controls,
  error,
  playing,
  onSurfaceClick,
}: {
  variant: "desktop" | "phone";
  leading: ReactNode;
  title: string;
  timecode: string;
  actions: ReactNode;
  subtitle: ReactNode;
  inspector: ReactNode;
  onCloseInspector: () => void;
  controls: ReactNode;
  error: ReactNode;
  playing: boolean;
  onSurfaceClick: () => void;
}) {
  const t = useT();
  const { visible, reveal } = useAutoHide(playing && !inspector);
  const wasHidden = useRef(false);
  const chrome = cn(
    "transition-opacity",
    visible ? "opacity-100" : "pointer-events-none opacity-0",
  );

  return (
    <div className="absolute inset-0" onPointerMove={reveal} onPointerDown={reveal}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: клавіатурний еквівалент — пробіл */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: поверхня відео, як у будь-якому плеєрі */}
      <div
        className="absolute inset-0"
        onPointerDown={() => {
          wasHidden.current = !visible;
        }}
        onClick={() => {
          // на телефоні перший дотик по прихованих контролах лише показує їх
          if (variant === "phone" && wasHidden.current) return;
          onSurfaceClick();
        }}
      />
      <div
        className={cn(
          "absolute inset-x-0 top-0 flex items-center gap-3 bg-bg/70 px-[calc(var(--s-4)+var(--safe-left))] pt-[calc(var(--s-2)+var(--safe-top))] pb-2",
          chrome,
        )}
      >
        {leading}
        <span className="min-w-0 flex-1 truncate t-title-md">{title}</span>
        <MetaLabel className="tabular-nums">{timecode}</MetaLabel>
        {actions}
      </div>

      {variant === "desktop" ? (
        subtitle && <DraggableSubtitle>{subtitle}</DraggableSubtitle>
      ) : (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-[calc(7rem+var(--safe-bottom))] flex px-[calc(var(--s-4)+var(--safe-left))]",
            inspector ? "justify-start" : "justify-center",
          )}
        >
          {subtitle && (
            <div
              className={cn(
                "pointer-events-auto rounded-lg bg-surface/85 px-4 py-2",
                inspector ? "max-w-[56%]" : "max-w-[80%] text-center",
              )}
            >
              {subtitle}
            </div>
          )}
        </div>
      )}

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex flex-col gap-2 px-[calc(var(--s-4)+var(--safe-left))] pb-[calc(var(--s-2)+var(--safe-bottom))]",
          chrome,
        )}
      >
        {error}
        <div className="w-full rounded-lg bg-bg/70 px-2 py-1">{controls}</div>
      </div>

      {inspector && (
        <Card
          className={cn(
            "absolute overflow-y-auto",
            variant === "desktop"
              ? "top-1/2 left-1/2 max-h-[70dvh] w-[min(480px,90vw)] -translate-x-1/2 -translate-y-1/2"
              : "top-16 right-[calc(var(--s-4)+var(--safe-right))] max-h-[calc(100dvh-12rem)] w-[40%]",
          )}
        >
          {variant === "desktop" ? (
            // повний інспектор уже має свій заголовок — лише кнопка закриття в куті
            <div className="absolute top-2 right-2">
              <IconButton icon="close" label={t("common.close")} onClick={onCloseInspector} />
            </div>
          ) : (
            <div className="-mt-2 -mr-2 mb-1 flex items-center justify-between">
              <MetaLabel>{t("player.inspector.title")}</MetaLabel>
              <IconButton icon="close" label={t("common.close")} onClick={onCloseInspector} />
            </div>
          )}
          {inspector}
        </Card>
      )}
    </div>
  );
}

/**
 * Субтитри, які можна перетягнути за ручку в будь-яке місце екрана (і стрілками з клавіатури,
 * коли ручка у фокусі). Позиція — у налаштуваннях, у % від сцени.
 */
function DraggableSubtitle({ children }: { children: ReactNode }) {
  const t = useT();
  const pos = useSettings((s) => s.subtitlePosition);
  const setPos = useSettings((s) => s.setSubtitlePosition);
  const drag = useRef<{ dx: number; dy: number; rect: DOMRect } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const place = (p: SubtitlePosition) => setPos({ x: clamp(p.x, 5, 95), y: clamp(p.y, 12, 98) });

  function onDown(e: PointerEvent<HTMLButtonElement>) {
    const stage = box.current?.offsetParent?.getBoundingClientRect();
    if (!stage) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const anchorX = stage.left + (pos.x / 100) * stage.width;
    const anchorY = stage.top + (pos.y / 100) * stage.height;
    drag.current = { dx: e.clientX - anchorX, dy: e.clientY - anchorY, rect: stage };
  }
  function onMove(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d) return;
    place({
      x: ((e.clientX - d.dx - d.rect.left) / d.rect.width) * 100,
      y: ((e.clientY - d.dy - d.rect.top) / d.rect.height) * 100,
    });
  }
  function onKey(e: KeyboardEvent<HTMLButtonElement>) {
    const step = e.shiftKey ? 10 : 2;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    e.stopPropagation(); // не перемикати репліки, поки рухаємо субтитри
    place({ x: pos.x + m[0], y: pos.y + m[1] });
  }

  return (
    <div
      ref={box}
      className="absolute flex max-w-[80%] -translate-x-1/2 -translate-y-full items-start gap-2 rounded-lg bg-surface/85 py-2 pr-5 pl-2"
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
    >
      <button
        type="button"
        aria-label={t("player.moveSubtitles")}
        title={t("player.moveSubtitles")}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => {
          drag.current = null;
        }}
        onKeyDown={onKey}
        className="flex h-11 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-high active:cursor-grabbing"
      >
        <span className="material-symbols-outlined" aria-hidden="true">
          drag_indicator
        </span>
      </button>
      <div className="min-w-0 text-center">{children}</div>
    </div>
  );
}
