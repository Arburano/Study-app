/** Layout-клас визначається з розміру вікна, а не з платформи. Див. docs/DESIGN_SYSTEM.md §4. */
export type LayoutClass = "compact" | "compact-landscape" | "medium" | "expanded";

export const BREAKPOINTS = {
  /** < 600 — телефон вертикально */
  medium: 600,
  /** ≥ 1024 — ПК / планшет горизонтально */
  expanded: 1024,
  /** висота < 480 при горизонтальній орієнтації — телефон горизонтально */
  landscapeMaxHeight: 480,
} as const;

export function computeLayoutClass(width: number, height: number): LayoutClass {
  if (height < BREAKPOINTS.landscapeMaxHeight && width > height) return "compact-landscape";
  if (width < BREAKPOINTS.medium) return "compact";
  if (width < BREAKPOINTS.expanded) return "medium";
  return "expanded";
}

export const isPhone = (c: LayoutClass) => c === "compact" || c === "compact-landscape";
