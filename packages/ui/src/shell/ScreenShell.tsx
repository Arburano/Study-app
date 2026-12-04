import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "../cn";
import { useLayoutClass } from "../layout/LayoutProvider";
import { IconButton } from "../primitives/Button";
import { SegmentedControl } from "../primitives/Choice";
import { Icon } from "../primitives/Icon";
import { ScreenHeader, type ScreenHeaderProps } from "./ScreenHeader";
import { Sheet } from "./Sheet";
import { useShell } from "./ShellContext";

export type PaneId = "primary" | "secondary" | "tertiary";

export interface PaneTab {
  label: string;
  icon: string;
}

export interface ScreenShellProps {
  header: ScreenHeaderProps;
  /** Контекстний блок: у сайдбарі на expanded, у шторці за кнопкою в інших режимах. */
  context?: ReactNode;
  contextLabel?: string;
  primary: ReactNode;
  /** Ліва допоміжна панель (конспект). */
  secondary?: ReactNode;
  /** Права допоміжна панель (мапа / інспектор / код). */
  tertiary?: ReactNode;
  /** Підписи вкладок — потрібні, якщо є secondary/tertiary. */
  tabs?: Partial<Record<PaneId, PaneTab>>;
  /** Вкладка за замовчуванням для пейджера (compact) і бічної колонки. */
  defaultPane?: PaneId;
  /** Сховати глобальну навігацію (режим занурення). */
  immersive?: boolean;
  /** Підпис кнопки закриття шторки. */
  closeLabel?: string;
  /** Обмежити ширину основного контенту (для читання). */
  primaryMaxWidth?: "reading" | "none";
}

/**
 * Складає екран зі слотів під поточний layout-клас (docs/DESIGN_SYSTEM.md §5):
 * expanded — колонки; medium/landscape — основна + бічна з перемикачем; compact — свайп-пейджер.
 */
export function ScreenShell(props: ScreenShellProps) {
  const layout = useLayoutClass();
  const { sidebarSlot, setNavHidden } = useShell();
  const [contextOpen, setContextOpen] = useState(false);
  const hasAside = Boolean(props.secondary || props.tertiary);
  const usesPager = layout === "compact" && hasAside;

  useEffect(() => {
    setNavHidden(Boolean(props.immersive || usesPager));
    return () => setNavHidden(false);
  }, [props.immersive, usesPager, setNavHidden]);

  const contextInSidebar = layout === "expanded" && sidebarSlot !== null;
  const contextButton =
    props.context && !contextInSidebar ? (
      <IconButton
        icon="info"
        label={props.contextLabel ?? ""}
        onClick={() => setContextOpen(true)}
      />
    ) : null;

  const header = (
    <ScreenHeader
      {...props.header}
      actions={
        contextButton || props.header.actions ? (
          <>
            {props.header.actions}
            {contextButton}
          </>
        ) : undefined
      }
    />
  );

  const contextNodes = props.context ? (
    contextInSidebar && sidebarSlot ? (
      createPortal(props.context, sidebarSlot)
    ) : (
      <Sheet
        open={contextOpen}
        onOpenChange={setContextOpen}
        title={props.contextLabel}
        closeLabel={props.closeLabel ?? ""}
      >
        {props.context}
      </Sheet>
    )
  ) : null;

  const primaryClass = cn(
    "min-w-0",
    props.primaryMaxWidth === "reading" && "mx-auto w-full max-w-[680px]",
  );

  if (usesPager) {
    return (
      <div className="flex h-dvh flex-col">
        {header}
        <Pager {...props} primaryClass={primaryClass} />
        {contextNodes}
      </div>
    );
  }

  if (layout === "expanded") {
    return (
      <div className="flex min-h-dvh flex-col">
        {header}
        <div
          className={cn(
            "grid flex-1 items-start gap-6 p-6",
            hasAside && "grid-cols-[minmax(0,1fr)_minmax(320px,var(--inspector-w))]",
          )}
        >
          <main className={primaryClass}>{props.primary}</main>
          {hasAside && (
            <aside className="sticky top-6 flex flex-col gap-6">
              {props.tertiary}
              {props.secondary}
            </aside>
          )}
        </div>
        {contextNodes}
      </div>
    );
  }

  // medium / compact-landscape / compact без бічних панелей
  return (
    <div className="flex min-h-dvh flex-col">
      {header}
      <div
        className={cn(
          "flex flex-1 items-start",
          layout === "compact" ? "p-4" : "gap-6 p-6",
          layout === "compact-landscape" && "pr-[calc(var(--s-6)+var(--safe-right))]",
        )}
      >
        <main className={cn(primaryClass, "flex-1")}>{props.primary}</main>
        {hasAside && <SideColumn {...props} wide={layout === "compact-landscape"} />}
      </div>
      {contextNodes}
    </div>
  );
}

function SideColumn(props: ScreenShellProps & { wide: boolean }) {
  const panes = (["secondary", "tertiary"] as const).filter((p) => props[p]);
  const initial = panes.includes(props.defaultPane as never) ? props.defaultPane : panes[0];
  const [active, setActive] = useState<PaneId>(initial ?? "tertiary");
  return (
    <aside
      className={cn(
        "sticky top-6 flex shrink-0 flex-col gap-4",
        props.wide ? "w-[40%]" : "w-(--inspector-w)",
      )}
    >
      {panes.length > 1 && (
        <SegmentedControl
          block
          label=""
          value={active}
          onChange={setActive}
          options={panes.map((p) => ({
            value: p,
            label: props.tabs?.[p]?.label ?? p,
            icon: props.tabs?.[p]?.icon,
          }))}
        />
      )}
      {props[active]}
    </aside>
  );
}

function Pager(props: ScreenShellProps & { primaryClass: string }) {
  const order = (["secondary", "primary", "tertiary"] as const).filter((p) => props[p]);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<PaneId>(props.defaultPane ?? "primary");

  const scrollTo = (pane: PaneId, smooth: boolean) => {
    const el = scroller.current;
    const index = order.indexOf(pane as never);
    if (!el || index < 0) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
  };

  // Стартова вкладка — без анімації, до першого кадру.
  // biome-ignore lint/correctness/useExhaustiveDependencies: лише при монтуванні
  useLayoutEffect(() => scrollTo(active, false), []);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const pane = order[Math.round(el.scrollLeft / el.clientWidth)];
    if (pane && pane !== active) setActive(pane);
  };

  return (
    <>
      <div
        ref={scroller}
        onScroll={onScroll}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none]"
      >
        {order.map((pane) => (
          <section
            key={pane}
            aria-label={props.tabs?.[pane]?.label}
            className="h-full w-full shrink-0 snap-start snap-always overflow-y-auto p-4"
          >
            <div className={pane === "primary" ? props.primaryClass : undefined}>{props[pane]}</div>
          </section>
        ))}
      </div>
      <nav className="flex shrink-0 gap-2 border-t border-outline-variant bg-surface-low px-4 pt-2 pb-[calc(var(--s-2)+var(--safe-bottom))]">
        {order.map((pane) => {
          const tab = props.tabs?.[pane];
          const selected = pane === active;
          return (
            <button
              key={pane}
              type="button"
              aria-current={selected ? "page" : undefined}
              onClick={() => {
                setActive(pane);
                scrollTo(pane, true);
              }}
              className={cn(
                "flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-md transition-state",
                selected ? "bg-surface-high text-on-surface" : "text-on-surface-variant",
              )}
            >
              <Icon name={tab?.icon ?? "circle"} filled={selected} size={20} />
              <span className="t-label-sm text-[10px]">{tab?.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
