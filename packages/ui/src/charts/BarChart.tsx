import { useState } from "react";
import {
  axisText,
  type ChartBaseProps,
  frameClass,
  niceTicks,
  SrTable,
  Tooltip,
  useWidth,
} from "./shared";

const PAD = { top: 12, right: 8, bottom: 24, left: 36 };
const GAP = 2;
const RADIUS = 4;

/**
 * Стовпчики однієї серії (хвилини по днях). Монохромні: колір у UI — лише для
 * навчальних сигналів. `highlight` — індекс стовпчика, виділеного тоном (сьогодні).
 */
export function BarChart({
  data,
  title,
  columns,
  formatValue = String,
  height = 180,
  highlight,
  className,
}: ChartBaseProps & { highlight?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(0, ...data.map((d) => d.value));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] ?? 1;
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = height - PAD.top - PAD.bottom;
  const slot = data.length > 0 ? plotW / data.length : 0;
  const barW = Math.max(2, Math.min(40, slot * 0.6));
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;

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
                strokeDasharray={tick === 0 ? undefined : "2 4"}
              />
              <text x={PAD.left - 6} y={y(tick)} dy="0.35em" textAnchor="end" className={axisText}>
                {formatValue(tick)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx = PAD.left + slot * i + slot / 2;
            const h = Math.max(0, y(0) - y(d.value));
            const x = cx - barW / 2;
            const r = Math.min(RADIUS, h / 2, barW / 2);
            const yTop = y(0) - h;
            const active = hover === i;
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: стовпчики — позиції ряду
              <g key={i}>
                {h > 0 && (
                  <path
                    d={`M${x},${y(0)} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + barW - r} Q${x + barW},${yTop} ${x + barW},${yTop + r} V${y(0)} Z`}
                    className={
                      i === highlight || active ? "fill-on-surface" : "fill-on-surface-variant"
                    }
                    opacity={i === highlight || active ? 1 : 0.55}
                  />
                )}
                <text x={cx} y={height - 6} textAnchor="middle" className={axisText}>
                  {d.label}
                </text>
                {/* Зона наведення ширша за стовпчик — на всю колонку. */}
                <rect
                  x={PAD.left + slot * i + GAP / 2}
                  y={PAD.top}
                  width={Math.max(0, slot - GAP)}
                  height={plotH}
                  fill="transparent"
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover((v) => (v === i ? null : v))}
                />
              </g>
            );
          })}
        </svg>
      )}
      {hover !== null && data[hover] && (
        <Tooltip x={PAD.left + slot * hover + slot / 2} y={y(data[hover].value)}>
          {data[hover].tooltip}
        </Tooltip>
      )}
      <SrTable title={title} columns={columns} data={data} />
    </div>
  );
}
