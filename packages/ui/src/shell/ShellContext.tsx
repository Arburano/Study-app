import { createContext, useContext } from "react";

export interface ShellContextValue {
  /** Місце в сайдбарі (expanded), куди екран портить свій `context`-слот. */
  sidebarSlot: HTMLElement | null;
  /** Екран просить сховати глобальну навігацію (плеєр, пейджер уроку, повторення). */
  setNavHidden: (hidden: boolean) => void;
}

export const ShellContext = createContext<ShellContextValue>({
  sidebarSlot: null,
  setNavHidden: () => {},
});

export const useShell = () => useContext(ShellContext);
