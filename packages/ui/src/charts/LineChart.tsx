import { useState } from "react";
import {
  axisText,
  type ChartBaseProps,
  frameClass,
  niceRange,
  SrTable,
  Tooltip,
  useWidth,
} from "./shared";

const PAD = { top: 12, right: 12, bottom: 24, left: 40 };

/** Лінія однієї серії (результати спроб) з перехрестям і підказкою. */
export function LineChart({
  data,
  title,
  columns,
  formatValue = String,
  height = 180,
  className,
}: ChartBaseProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const values = data.map((d) => d.value);
  const ticks = niceRange(Math.min(...values, Number.POSITIVE_INFINITY), Math.max(...values, 0));
  const lo = ticks[0] ?? 0;
  const hi = ticks[ticks.length - 1] ?? 1;
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = height - PAD.top - PAD.bottom;
  const x = (i: number) =>
    PAD.left + (data.length <= 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  const y = (v: number) => PAD.top + plotH - ((v - lo) / (hi - lo || 1)) * plotH;
  const path = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(d.value)}`).join(" ");
  // Підписи осі X — не більше ~6, щоб не налазили.
  const labelEvery = Math.max(1, Math.ceil(data.length / 6));

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    if (data.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / Math.max(1, rect.width);
    setHover(Math.round(rel * (data.length - 1)));
  }

  return (
    <div ref={ref} className={frameClass(className)}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={title}>
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-outline-variant"
                strokeWidth={1}
                strokeDasharray="2 4"
              />
              <text x={PAD.left - 6} y={y(tick)} dy="0.35em" textAnchor="end" className={axisText}>
                {formatValue(tick)}
              </text>
            </g>
          ))}
          {data.map((d, i) =>
            i % labelEvery === 0 || i === data.length - 1 ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: позиції ряду
              <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className={axisText}>
                {d.label}
              </text>
            ) : null,
          )}
          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={PAD.top}
              y2={PAD.top + plotH}
              className="stroke-outline"
              strokeWidth={1}
            />
          )}
          <path
            d={path}
            fill="none"
            className="stroke-on-surface"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {data.map((d, i) => (
            <circle
              // biome-ignore lint/suspicious/noArrayIndexKey: позиції ряду
              key={i}
              cx={x(i)}
              cy={y(d.value)}
              r={hover === i ? 5 : 4}
              className="fill-bg stroke-on-surface"
              strokeWidth={2}
            />
          ))}
          <rect
            x={PAD.left - 8}
            y={PAD.top}
            width={plotW + 16}
            height={plotH}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
      )}
      {hover !== null && data[hover] && (
        <Tooltip x={x(hover)} y={y(data[hover].value)}>
          {data[hover].tooltip}
        </Tooltip>
      )}
      <SrTable title={title} columns={columns} data={data} />
    </div>
  );
}
