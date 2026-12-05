import type { ComponentType } from "react";
import { cn } from "../cn";
import { useLayoutClass } from "../layout/LayoutProvider";
import { Icon } from "../primitives/Icon";
import type { NavLinkProps } from "./AppShell";

export interface TabNavItem {
  id: string;
  to: string;
  label: string;
  icon?: string;
  active: boolean;
}

export interface TabNavProps {
  items: TabNavItem[];
  /** Доступна назва групи вкладок. */
  label: string;
  LinkComponent: ComponentType<NavLinkProps>;
}

/**
 * Вкладки-посилання під хедером (розділи курсу). Монохромні; на вузькому екрані
 * гортаються горизонтально, активна вкладка прокручується у видиму зону.
 */
export function TabNav({ items, label, LinkComponent }: TabNavProps) {
  const layout = useLayoutClass();
  const phone = layout === "compact" || layout === "compact-landscape";
  return (
    <nav aria-label={label} className="overflow-x-auto [scrollbar-width:none]">
      <ul className={cn("flex min-w-max gap-1", phone ? "px-2" : "px-4")}>
        {items.map((item) => (
          <li key={item.id}>
            <LinkComponent
              to={item.to}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "flex h-10 touch:h-11 items-center gap-2 border-b-2 px-3 t-label-lg transition-state",
                item.active
                  ? "border-on-surface text-on-surface"
                  : "border-transparent text-on-surface-variant hover:text-on-surface",
              )}
            >
              {item.icon && !phone && <Icon name={item.icon} size={18} filled={item.active} />}
              {item.label}
            </LinkComponent>
          </li>
        ))}
      </ul>
    </nav>
  );
}
