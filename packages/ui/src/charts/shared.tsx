import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "../cn";

export interface ChartDatum {
  /** Підпис на осі X (короткий: «пн», «12.05»). */
  label: string;
  value: number;
  /** Текст підказки при наведенні / фокусі (повний: дата + значення). */
  tooltip: string;
}

export interface ChartBaseProps {
  data: ChartDatum[];
  /** Доступна назва графіка (також підпис прихованої таблиці). */
  title: string;
  /** Заголовки колонок прихованої таблиці. */
  columns: [string, string];
  /** Формат чисел на осі Y. */
  formatValue?: (v: number) => string;
  height?: number;
  className?: string;
}

/** Ширина контейнера (графік малюється в пікселях, без розтягування тексту). */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** «Гарні» поділки осі Y від 0: 0, крок, 2·крок… ≥ max. */
export function niceTicks(max: number, count = 3): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = 0; v < max + step * 0.999; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

export function niceRange(min: number, max: number, count = 3): number[] {
  if (min === max) return [Math.max(0, min - 1), min, min + 1];
  const raw = (max - min) / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v < max + step * 0.999; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

export function Tooltip({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md border border-outline-variant bg-surface-high px-2 py-1 t-label-lg whitespace-nowrap text-on-surface"
      style={{ left: x, top: y - 8 }}
    >
      {children}
    </div>
  );
}

/** Та сама інформація таблицею — для скрінрідерів (графік не єдине джерело). */
export function SrTable({
  title,
  columns,
  data,
}: Pick<ChartBaseProps, "title" | "columns" | "data">) {
  return (
    <table className="sr-only">
      <caption>{title}</caption>
      <thead>
        <tr>
          <th>{columns[0]}</th>
          <th>{columns[1]}</th>
        </tr>
      </thead>
      <tbody>
        {data.map((d, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: рядки — позиції ряду
          <tr key={i}>
            <td>{d.label}</td>
            <td>{d.tooltip}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const axisText = "fill-on-surface-variant t-label-sm";
export const frameClass = (className?: string) => cn("relative w-full select-none", className);
