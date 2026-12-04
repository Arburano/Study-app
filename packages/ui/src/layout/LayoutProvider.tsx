import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { computeLayoutClass, type LayoutClass } from "./layoutClass";

const LayoutContext = createContext<LayoutClass>("expanded");

function current(): LayoutClass {
  if (typeof window === "undefined") return "expanded";
  return computeLayoutClass(window.innerWidth, window.innerHeight);
}

/** Стежить за розміром вікна, кладе клас у контекст і в `<html data-layout>` (для CSS-варіантів). */
export function LayoutProvider({ children }: { children: ReactNode }) {
  const [layout, setLayout] = useState<LayoutClass>(current);

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setLayout(current()));
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    onResize();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.layout = layout;
  }, [layout]);

  return <LayoutContext.Provider value={layout}>{children}</LayoutContext.Provider>;
}

export function useLayoutClass(): LayoutClass {
  return useContext(LayoutContext);
}
