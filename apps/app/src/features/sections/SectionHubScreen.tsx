import { Card, Icon, MetaLabel, ScreenShell, useLayoutClass } from "@study/ui";
import { type MessageKey, useT } from "../../shared/i18n";

type Section = "lang" | "learn" | "lab";

const ITEMS: Record<Section, ReadonlyArray<{ key: string; icon: string; stage: number }>> = {
  lang: [
    { key: "catalog", icon: "movie", stage: 1 },
    { key: "player", icon: "subtitles", stage: 1 },
    { key: "vocab", icon: "menu_book", stage: 2 },
    { key: "review", icon: "style", stage: 2 },
    { key: "downloads", icon: "download", stage: 3 },
  ],
  learn: [
    { key: "lesson", icon: "article", stage: 4 },
    { key: "mindmap", icon: "hub", stage: 4 },
    { key: "mentor", icon: "psychology", stage: 5 },
    { key: "body", icon: "accessibility_new", stage: 7 },
  ],
  lab: [
    { key: "circuit", icon: "electrical_services", stage: 6 },
    { key: "arduino", icon: "developer_board", stage: 6 },
    { key: "pcb", icon: "layers", stage: 6 },
  ],
};

/** Тимчасовий хаб розділу: показує, що в ньому з'явиться і на якому етапі роадмапу. */
export function SectionHubScreen({ section }: { section: Section }) {
  const t = useT();
  const layout = useLayoutClass();
  return (
    <ScreenShell
      header={{
        title: t(`sections.${section}.title`),
        meta: t(`sections.${section}.meta`),
        large: true,
      }}
      primary={
        <ul
          className={
            layout === "compact"
              ? "flex flex-col gap-3"
              : "grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4"
          }
        >
          {ITEMS[section].map((item) => (
            <li key={item.key}>
              <Card tone="muted" className="flex h-full items-start gap-3">
                <Icon name={item.icon} className="mt-0.5 text-on-surface-variant" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="t-title-md">
                    {t(`sections.${section}.items.${item.key}` as MessageKey)}
                  </span>
                  <MetaLabel>{t("sections.stageNote", { stage: item.stage })}</MetaLabel>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      }
    />
  );
}
