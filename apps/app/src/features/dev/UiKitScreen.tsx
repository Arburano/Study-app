import {
  Button,
  Card,
  Chip,
  IconButton,
  Input,
  Keycap,
  MetaLabel,
  ProgressBar,
  ScreenShell,
  SegmentedControl,
  Sheet,
  Skeleton,
  StatTile,
} from "@study/ui";
import { useState } from "react";
import { useT } from "../../shared/i18n";

/**
 * Вітрина дизайн-системи (маршрут /dev/ui). Тексти тут — демонстраційний контент, тому без i18n.
 * Тримає три панелі, щоб перевіряти ScreenShell: колонки (ПК), бічна колонка (планшет/landscape), пейджер (телефон).
 */
export function UiKitScreen() {
  const t = useT();
  const [mode, setMode] = useState<"watch" | "shadow">("watch");
  const [chip, setChip] = useState("learning");
  const [sheet, setSheet] = useState(false);

  return (
    <>
      <Sheet
        open={sheet}
        onOpenChange={setSheet}
        title="Sheet"
        description="BOTTOM ON PHONE · SIDE ELSEWHERE"
        closeLabel={t("common.close")}
      >
        <p className="t-body-md text-on-surface-variant">
          Bottom sheet on compact, side sheet on other layouts.
        </p>
      </Sheet>
      <ScreenShell
        header={{ title: t("dev.title"), meta: t("dev.meta") }}
        tabs={{
          secondary: { label: "Notes", icon: "edit_note" },
          primary: { label: "Kit", icon: "widgets" },
          tertiary: { label: "Inspector", icon: "manage_search" },
        }}
        closeLabel={t("common.close")}
        primary={
          <div className="flex flex-col gap-6">
            <Card className="flex flex-col gap-4">
              <MetaLabel>Buttons</MetaLabel>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" icon="play_arrow">
                  Primary
                </Button>
                <Button>Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <IconButton icon="volume_up" label="Play audio" variant="secondary" />
                <Button onClick={() => setSheet(true)}>Open sheet</Button>
              </div>
              <div className="flex items-center gap-2">
                <Keycap>Space</Keycap>
                <Keycap>←</Keycap>
                <Keycap>→</Keycap>
                <MetaLabel>keycaps hidden on touch</MetaLabel>
              </div>
            </Card>
            <Card className="flex flex-col gap-4">
              <MetaLabel>Choice</MetaLabel>
              <SegmentedControl
                label="Mode"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "watch", label: "Watch" },
                  { value: "shadow", label: "Shadowing" },
                ]}
              />
              <div className="flex gap-2 overflow-x-auto">
                {[
                  ["learning", "Learning", 38],
                  ["due", "Due", 18],
                  ["known", "Known", 104],
                ].map(([id, label, count]) => (
                  <Chip
                    key={id}
                    label={String(label)}
                    count={Number(count)}
                    selected={chip === id}
                    onClick={() => setChip(String(id))}
                  />
                ))}
              </div>
              <Input icon="search" placeholder="Search…" />
            </Card>
            <div className="grid grid-cols-2 gap-4">
              <StatTile label="Weekly time" value="11.4 hrs" caption="+1.8 hrs" />
              <StatTile label="FSRS" value="91.4%" caption="18 cards due" />
            </div>
            <Card className="flex flex-col gap-3">
              <MetaLabel>Subtitle tokens</MetaLabel>
              <p className="t-subtitle">
                We{" "}
                <span className="rounded-sm border border-word-learning px-1 text-word-learning">
                  caught
                </span>{" "}
                the <span className="text-word-unknown underline underline-offset-4">suspect</span>{" "}
                before he could <span className="text-word-learning">figure out</span> our plan.
              </p>
              <ProgressBar value={0.68} label="Progress" />
              <Skeleton className="h-4 w-2/3" />
            </Card>
          </div>
        }
        secondary={
          <Card className="flex flex-col gap-3">
            <MetaLabel>Lesson 04 · §2.3 · para 2</MetaLabel>
            <blockquote className="border-l-2 border-on-surface pl-3 t-body-md">
              “Morning sunlight triggers a cortisol peak within the first 30–45 minutes after
              waking.”
            </blockquote>
          </Card>
        }
        tertiary={
          <Card className="flex flex-col gap-3">
            <MetaLabel>Word inspector · pause</MetaLabel>
            <div className="flex items-baseline gap-2">
              <span className="t-headline-md">catch</span>
              <span className="t-mono-md text-on-surface-variant">/kætʃ/</span>
            </div>
            <MetaLabel className="normal-case">caught → catch · Past Simple</MetaLabel>
            <Button variant="primary" icon="bookmark_add" block>
              + Add to vocab
            </Button>
          </Card>
        }
      />
    </>
  );
}
