import { ScreenShell } from "@study/ui";
import { useT } from "../../shared/i18n";
import { PlannedSection } from "../../shared/ui/PlannedList";

/**
 * Практика — усе, що закріплює знання, з усіх курсів: повторення, контрольні, розминка.
 * Тут «робимо»; результати дивимось у «Прогресі».
 */
export function PracticeScreen() {
  const t = useT();
  return (
    <ScreenShell
      header={{ title: t("practice.title"), meta: t("practice.meta"), large: true }}
      primary={
        <div className="flex flex-col gap-8">
          <PlannedSection
            title={t("practice.review.title")}
            hint={t("practice.review.hint")}
            items={[
              { id: "due", icon: "style", stage: 2, label: t("practice.modules.dueCards") },
              { id: "mixed", icon: "shuffle", stage: 5, label: t("practice.modules.mixedReview") },
            ]}
          />
          <PlannedSection
            title={t("practice.checks.title")}
            hint={t("practice.checks.hint")}
            items={[
              {
                id: "pending",
                icon: "fact_check",
                stage: 5,
                label: t("practice.modules.pendingChecks"),
              },
              { id: "retakes", icon: "replay", stage: 5, label: t("practice.modules.retakes") },
            ]}
          />
          <PlannedSection
            title={t("practice.warmup.title")}
            hint={t("practice.warmup.hint")}
            items={[
              {
                id: "attention",
                icon: "center_focus_strong",
                label: t("practice.modules.attention"),
              },
              { id: "memory", icon: "grid_view", label: t("practice.modules.memory") },
              { id: "logic", icon: "extension", label: t("practice.modules.logic") },
            ]}
          />
        </div>
      }
    />
  );
}
