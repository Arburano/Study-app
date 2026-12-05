import { Card, Icon, MetaLabel, SectionHeader, useLayoutClass } from "@study/ui";
import { useT } from "../i18n";

export interface PlannedItem {
  id: string;
  label: string;
  icon: string;
  /** Етап роадмапу; без нього — «Пізніше». */
  stage?: number;
}

/**
 * Тимчасова заглушка розділу: що тут з'явиться і на якому етапі роадмапу.
 * Замінюється справжнім вмістом у міру реалізації модулів.
 */
export function PlannedList({ items }: { items: PlannedItem[] }) {
  const t = useT();
  const compact = useLayoutClass() === "compact";
  return (
    <ul
      className={
        compact
          ? "flex flex-col gap-3"
          : "grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4"
      }
    >
      {items.map((item) => (
        <li key={item.id}>
          <Card tone="muted" className="flex h-full items-start gap-3">
            <Icon name={item.icon} className="mt-0.5 text-on-surface-variant" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="t-title-md">{item.label}</span>
              <MetaLabel>
                {item.stage ? t("planned.stage", { stage: item.stage }) : t("planned.later")}
              </MetaLabel>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}

/** Секція екрана: мітка, пояснення одним реченням і вміст. */
export function PlannedSection({
  title,
  hint,
  items,
}: {
  title: string;
  hint: string;
  items: PlannedItem[];
}) {
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title={title} />
      <p className="t-body-md text-on-surface-variant">{hint}</p>
      <PlannedList items={items} />
    </section>
  );
}
